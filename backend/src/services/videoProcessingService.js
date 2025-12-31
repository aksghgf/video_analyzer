import ffmpeg from 'fluent-ffmpeg';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import Video from '../models/Video.js';
import { getIO } from '../sockets/socketInstance.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Video processing service that handles:
 * 1. Video validation and metadata extraction
 * 2. Content sensitivity analysis (simulated)
 * 3. Real-time progress updates via Socket.io
 * 4. Video optimization for streaming
 */
export class VideoProcessingService {
  /**
   * Process video asynchronously
   * @param {String} videoId - MongoDB video document ID
   * @param {String} videoPath - Full path to uploaded video file
   */
  static async processVideo(videoId, videoPath) {
    try {
      const video = await Video.findById(videoId);
      if (!video) {
        throw new Error('Video not found');
      }

      // Emit processing start
      this.emitProgress(video.user.toString(), videoId, 0, 'validating', 'Starting video validation...');

      // Step 1: Validate and extract metadata
      await this.validateAndExtractMetadata(videoId, videoPath);

      // Step 2: Store and prepare for streaming
      this.emitProgress(video.user.toString(), videoId, 30, 'storing', 'Preparing video for streaming...');
      await this.prepareForStreaming(videoId, videoPath);

      // Step 3: Content analysis
      this.emitProgress(video.user.toString(), videoId, 60, 'analyzing', 'Analyzing content sensitivity...');
      const analysisResult = await this.analyzeContent(videoId, videoPath);

      // Step 4: Update final status
      this.emitProgress(video.user.toString(), videoId, 90, 'finalizing', 'Finalizing...');
      
      await Video.findByIdAndUpdate(videoId, {
        status: analysisResult.safetyStatus === 'safe' ? 'safe' : 'flagged',
        safetyStatus: analysisResult.safetyStatus,
        safetyScore: analysisResult.score,
        processingProgress: 100,
        processingStep: 'complete',
        processedAt: new Date()
      });

      // Emit completion
      this.emitProgress(video.user.toString(), videoId, 100, 'complete', 'Processing complete!', {
        status: analysisResult.safetyStatus === 'safe' ? 'safe' : 'flagged',
        safetyScore: analysisResult.score
      });

    } catch (error) {
      console.error('Video processing error:', error);
      
      const video = await Video.findById(videoId);
      if (video) {
        await Video.findByIdAndUpdate(videoId, {
          status: 'failed',
          processingStep: 'failed',
          processingProgress: 0
        });

        this.emitProgress(video.user.toString(), videoId, 0, 'failed', `Processing failed: ${error.message}`);
      }
    }
  }

  /**
   * Validate video and extract metadata using FFmpeg
   */
  static async validateAndExtractMetadata(videoId, videoPath) {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, async (err, metadata) => {
        if (err) {
          reject(new Error(`Invalid video file: ${err.message}`));
          return;
        }

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        if (!videoStream) {
          reject(new Error('No video stream found in file'));
          return;
        }

        const duration = metadata.format.duration || 0;
        const width = videoStream.width || 0;
        const height = videoStream.height || 0;
        const bitrate = metadata.format.bit_rate ? parseInt(metadata.format.bit_rate) : 0;
        const codec = videoStream.codec_name || 'unknown';

        await Video.findByIdAndUpdate(videoId, {
          duration: Math.round(duration),
          metadata: {
            width,
            height,
            bitrate,
            codec
          },
          status: 'processing',
          processingProgress: 20,
          processingStep: 'validated'
        });

        this.emitProgress(
          (await Video.findById(videoId)).user.toString(),
          videoId,
          20,
          'validated',
          'Video validated successfully'
        );

        resolve(metadata);
      });
    });
  }

  /**
   * Prepare video for streaming (optimize if needed)
   * In production, this could create multiple quality versions
   */
  static async prepareForStreaming(videoId, videoPath) {
    // For now, we just ensure the file is ready
    // In production, you might want to:
    // - Create optimized versions (720p, 1080p, etc.)
    // - Generate thumbnails
    // - Create HLS segments for adaptive streaming
    
    const video = await Video.findById(videoId);
    this.emitProgress(
      video.user.toString(),
      videoId,
      50,
      'stored',
      'Video ready for streaming'
    );

    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  /**
   * Analyze content sensitivity
   * This is a simulated analysis - in production, integrate with ML models or content moderation APIs
   */
  static async analyzeContent(videoId, videoPath) {
    // Simulate analysis time
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulated analysis logic
    // In production, this would:
    // - Extract frames at intervals
    // - Run image classification models
    // - Check for inappropriate content
    // - Return safety score and status

    const video = await Video.findById(videoId);
    const fileSizeMB = video.size / (1024 * 1024);
    const duration = video.duration;

    // Simple heuristic: larger files and longer videos might need more scrutiny
    // This is just a demo - replace with real ML model
    let safetyScore = 85; // Base score
    if (fileSizeMB > 500) safetyScore -= 10;
    if (duration > 3600) safetyScore -= 5;

    // Randomize slightly for demo purposes
    safetyScore += Math.random() * 10 - 5;
    safetyScore = Math.max(0, Math.min(100, Math.round(safetyScore)));

    const safetyStatus = safetyScore >= 70 ? 'safe' : 'flagged';

    this.emitProgress(
      video.user.toString(),
      videoId,
      80,
      'analyzed',
      `Content analysis complete: ${safetyStatus}`
    );

    return {
      safetyStatus,
      score: safetyScore
    };
  }

  /**
   * Emit progress update via Socket.io
   */
  static emitProgress(userId, videoId, progress, step, message, additionalData = {}) {
    const io = getIO();
    if (io) {
      io.to(`user:${userId}`).emit('video-progress', {
        videoId,
        progress,
        step,
        message,
        timestamp: new Date().toISOString(),
        ...additionalData
      });
    }
  }
}

