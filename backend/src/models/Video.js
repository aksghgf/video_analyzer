import mongoose from 'mongoose';

const videoSchema = new mongoose.Schema({
  filename: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'analyzing', 'safe', 'flagged', 'failed'],
    default: 'pending'
  },
  processingProgress: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  processingStep: {
    type: String,
    default: 'pending'
  },
  safetyStatus: {
    type: String,
    enum: ['safe', 'flagged', null],
    default: null
  },
  safetyScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true // For efficient multi-tenant queries
  },
  metadata: {
    width: Number,
    height: Number,
    bitrate: Number,
    codec: String
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  processedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Index for efficient queries
videoSchema.index({ user: 1, uploadedAt: -1 });
videoSchema.index({ user: 1, status: 1 });
videoSchema.index({ user: 1, safetyStatus: 1 });

export default mongoose.model('Video', videoSchema);

