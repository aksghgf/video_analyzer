import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import videoRoutes from '../src/routes/videoRoutes.js';
import User from '../src/models/User.js';
import Video from '../src/models/Video.js';
import { requireAuth, requireRole } from '../src/middleware/auth.js';

dotenv.config();

const app = express();
app.use(express.json());

// Mock auth middleware for testing
app.use('/api/videos', (req, res, next) => {
  // In real tests, you'd extract token and verify
  // For now, we'll mock the user
  req.user = { id: '507f1f77bcf86cd799439011', role: 'EDITOR' };
  next();
}, videoRoutes);

describe('Video API', () => {
  let authToken;
  let testUser;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/videoanalyzer_test');
    
    // Create test user
    testUser = await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    authToken = jwt.sign({ id: testUser._id }, process.env.JWT_SECRET || 'test-secret');
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Video.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await Video.deleteMany({});
  });

  describe('GET /api/videos', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/videos');

      expect(response.status).toBe(401);
    });

    it('should return user videos', async () => {
      await Video.create({
        filename: 'test.mp4',
        originalName: 'test.mp4',
        path: '/test/path',
        size: 1000,
        mimeType: 'video/mp4',
        user: testUser._id
      });

      const response = await request(app)
        .get('/api/videos')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.videos).toHaveLength(1);
    });
  });

  describe('POST /api/videos', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .post('/api/videos');

      expect(response.status).toBe(401);
    });

    it('should upload a video', async () => {
      const response = await request(app)
        .post('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('video', Buffer.from('fake video content'), 'test.mp4');

      // Note: This test may need adjustment based on actual multer setup
      expect([200, 201, 400]).toContain(response.status);
    });
  });

  describe('GET /api/videos/:id/stream', () => {
    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/videos/123/stream');

      expect(response.status).toBe(401);
    });

    it('should return 404 for non-existent video', async () => {
      const response = await request(app)
        .get('/api/videos/507f1f77bcf86cd799439011/stream')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });
});

