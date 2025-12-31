import Video from '../models/Video.js';
import { sendSuccess, sendError } from '../utils/responseHandler.js';
import { VideoProcessingService } from '../services/videoProcessingService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Upload video
 */
export const uploadVideo = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 'No video file provided', 400);
    }

    const video = await Video.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      path: req.file.path,
      size: req.file.size,
      mimeType: req.file.mimetype,
      user: req.user.id,
      status: 'pending',
      processingProgress: 0,
      processingStep: 'pending'
    });

    // Start async processing
    VideoProcessingService.processVideo(video._id, req.file.path).catch(err => {
      console.error('Background processing error:', err);
    });

    sendSuccess(res, 'Video uploaded successfully. Processing started.', {
      video: {
        id: video._id,
        filename: video.filename,
        originalName: video.originalName,
        size: video.size,
        status: video.status,
        uploadedAt: video.uploadedAt
      }
    }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all videos (multi-tenant: only user's own videos, or all if ADMIN)
 */
export const getVideos = async (req, res, next) => {
  try {
    const { status, safetyStatus, sortBy = 'uploadedAt', sortOrder = 'desc', page = 1, limit = 10 } = req.query;

    // Build query - multi-tenant enforcement
    const query = {};
    
    // Only show user's videos unless they're ADMIN
    if (req.user.role !== 'ADMIN') {
      query.user = req.user.id;
    }

    // Apply filters
    if (status) {
      query.status = status;
    }
    if (safetyStatus) {
      query.safetyStatus = safetyStatus;
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const videos = await Video.find(query)
      .populate('user', 'username email')
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await Video.countDocuments(query);

    sendSuccess(res, 'Videos retrieved successfully', {
      videos,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single video by ID
 */
export const getVideo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = { _id: id };
    
    // Multi-tenant: only allow access to own videos unless ADMIN
    if (req.user.role !== 'ADMIN') {
      query.user = req.user.id;
    }

    const video = await Video.findOne(query).populate('user', 'username email');

    if (!video) {
      return sendError(res, 'Video not found', 404);
    }

    sendSuccess(res, 'Video retrieved successfully', { video });
  } catch (error) {
    next(error);
  }
};

/**
 * Stream video with HTTP range request support
 */
export const streamVideo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = { _id: id };
    
    // Multi-tenant enforcement
    if (req.user.role !== 'ADMIN') {
      query.user = req.user.id;
    }

    const video = await Video.findOne(query);

    if (!video) {
      return sendError(res, 'Video not found', 404);
    }

    // Check if file exists
    const videoPath = path.resolve(video.path);
    if (!fs.existsSync(videoPath)) {
      return sendError(res, 'Video file not found on server', 404);
    }

    const stat = fs.statSync(videoPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      // Parse range header
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(videoPath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': video.mimeType || 'video/mp4',
      };
      res.writeHead(206, head);
      file.pipe(res);
    } else {
      // Send entire file if no range requested
      const head = {
        'Content-Length': fileSize,
        'Content-Type': video.mimeType || 'video/mp4',
      };
      res.writeHead(200, head);
      fs.createReadStream(videoPath).pipe(res);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Delete video
 */
export const deleteVideo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = { _id: id };
    
    // Multi-tenant enforcement
    if (req.user.role !== 'ADMIN') {
      query.user = req.user.id;
    }

    const video = await Video.findOne(query);

    if (!video) {
      return sendError(res, 'Video not found', 404);
    }

    // Delete file from filesystem
    const videoPath = path.resolve(video.path);
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    // Delete from database
    await Video.findByIdAndDelete(id);

    sendSuccess(res, 'Video deleted successfully');
  } catch (error) {
    next(error);
  }
};

