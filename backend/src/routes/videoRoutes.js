import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  uploadVideo,
  getVideos,
  getVideo,
  streamVideo,
  deleteVideo
} from '../controllers/videoController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = process.env.UPLOAD_PATH || path.join(__dirname, '../../uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    // Generate safe filename: timestamp-userId-originalname
    const uniqueSuffix = `${Date.now()}-${req.user.id}-${file.originalname}`;
    cb(null, uniqueSuffix);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = (process.env.ALLOWED_VIDEO_TYPES || 'video/mp4,video/quicktime,video/x-msvideo,video/webm').split(',');
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 500 * 1024 * 1024 // 500MB default
  }
});

const router = express.Router();

// All video routes require authentication
router.use(requireAuth);

// Upload requires EDITOR or ADMIN role
router.post('/', requireRole('EDITOR', 'ADMIN'), upload.single('video'), uploadVideo);

// Get all videos (VIEWER, EDITOR, ADMIN can view)
router.get('/', getVideos);

// Get single video
router.get('/:id', getVideo);

// Stream video
router.get('/:id/stream', streamVideo);

// Delete video (EDITOR can delete own, ADMIN can delete any)
router.delete('/:id', requireRole('EDITOR', 'ADMIN'), deleteVideo);

export default router;

