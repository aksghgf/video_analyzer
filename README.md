# Full-Stack Video Analyzer Platform

A production-ready video management platform with real-time processing, content sensitivity analysis, and multi-tenant support.

## 🎯 Features

- **Video Upload & Management**: Upload videos with progress tracking
- **Real-Time Processing**: Live updates via WebSocket during video processing
- **Content Analysis**: Automatic safety classification (safe/flagged)
- **Video Streaming**: HTTP range request support for efficient video playback
- **Multi-Tenant**: Users only see their own videos
- **Role-Based Access Control (RBAC)**: VIEWER, EDITOR, and ADMIN roles
- **Responsive UI**: Modern, mobile-friendly interface

## 🏗️ Architecture

### Backend
- **Node.js + Express**: RESTful API server
- **MongoDB + Mongoose**: Database and ODM
- **Socket.io**: Real-time communication
- **Multer**: File upload handling
- **FFmpeg**: Video processing and metadata extraction
- **JWT**: Authentication and authorization

### Frontend
- **React + Vite**: Modern frontend framework
- **React Router**: Client-side routing
- **Socket.io Client**: Real-time updates
- **TailwindCSS**: Styling
- **Axios**: HTTP client

## 📁 Project Structure

```
FullStackVideoAnalyzer/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/      # Route controllers
│   │   ├── middleware/       # Auth, error handling
│   │   ├── models/           # Mongoose models
│   │   ├── routes/           # API routes
│   │   ├── services/         # Business logic (video processing)
│   │   ├── sockets/          # Socket.io handlers
│   │   ├── utils/            # Helper functions
│   │   └── app.js
│   ├── uploads/              # Video storage
│   ├── tests/                # Test files
│   └── server.js             # Entry point
└── frontend/
    ├── src/
    │   ├── components/       # Reusable components
    │   ├── context/          # React contexts (Auth, Socket)
    │   ├── pages/            # Page components
    │   └── App.jsx
    └── vite.config.js
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- FFmpeg installed on your system

#### Installing FFmpeg

**Windows:**
```bash
# Using Chocolatey
choco install ffmpeg

# Or download from https://ffmpeg.org/download.html
```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/videoanalyzer
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=524288000
UPLOAD_PATH=./uploads
ALLOWED_VIDEO_TYPES=video/mp4,video/quicktime,video/x-msvideo,video/webm
FRONTEND_URL=http://localhost:5173
```

5. Create uploads directory:
```bash
mkdir uploads
```

6. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 📚 API Documentation

### Authentication Endpoints

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Video Endpoints

#### Upload Video
```http
POST /api/videos
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form Data:
  video: <file>
```

#### Get All Videos
```http
GET /api/videos?status=safe&safetyStatus=safe&sortBy=uploadedAt&sortOrder=desc&page=1&limit=10
Authorization: Bearer <token>
```

Query Parameters:
- `status`: Filter by processing status (pending, processing, analyzing, safe, flagged, failed)
- `safetyStatus`: Filter by safety status (safe, flagged)
- `sortBy`: Sort field (uploadedAt, size, duration)
- `sortOrder`: Sort direction (asc, desc)
- `page`: Page number
- `limit`: Items per page

#### Get Single Video
```http
GET /api/videos/:id
Authorization: Bearer <token>
```

#### Stream Video
```http
GET /api/videos/:id/stream
Authorization: Bearer <token>
Range: bytes=0-1023
```

Supports HTTP range requests for video streaming.

#### Delete Video
```http
DELETE /api/videos/:id
Authorization: Bearer <token>
```

## 🔐 Role-Based Access Control

### Roles

- **VIEWER**: Read-only access to assigned videos
- **EDITOR**: Can upload and manage own videos
- **ADMIN**: Full access to all videos and user management

### Multi-Tenant Security

- Users can only access their own videos (enforced at database query level)
- ADMIN role bypasses multi-tenant restrictions
- All video routes require authentication

## 🧪 Testing

Run backend tests:
```bash
cd backend
npm test
```

## 📦 Deployment

### Backend Deployment

1. Set environment variables on your hosting platform
2. Ensure MongoDB Atlas connection string is configured
3. Set `NODE_ENV=production`
4. Use a process manager like PM2:
```bash
pm2 start server.js --name video-analyzer
```

### Frontend Deployment

#### Vercel
```bash
cd frontend
vercel
```

#### Netlify
```bash
cd frontend
npm run build
# Deploy dist/ folder to Netlify
```

Update `FRONTEND_URL` in backend `.env` to match your frontend URL.

### MongoDB Atlas Setup

1. Create a cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get connection string
3. Update `MONGODB_URI` in backend `.env`
4. Whitelist your server IP address

### Environment Variables for Production

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/videoanalyzer
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://your-frontend-domain.com
MAX_FILE_SIZE=524288000
UPLOAD_PATH=./uploads
```

## 🎬 Usage Guide

### For Users

1. **Register/Login**: Create an account or sign in
2. **Upload Video**: Navigate to Upload page and select a video file
3. **Monitor Progress**: Watch real-time processing updates
4. **View Library**: Browse your videos with filtering options
5. **Watch Videos**: Click on a video to view details and stream

### For Administrators

- Access all users' videos
- Manage user accounts (via API)
- Monitor system-wide video processing

## 🔧 Configuration

### File Upload Limits

Edit `MAX_FILE_SIZE` in `.env` (in bytes):
- Default: 500MB (524288000 bytes)

### Allowed Video Types

Edit `ALLOWED_VIDEO_TYPES` in `.env`:
- Default: `video/mp4,video/quicktime,video/x-msvideo,video/webm`

### Video Processing

The system processes videos in stages:
1. **Validating**: File validation and metadata extraction
2. **Storing**: Preparing for streaming
3. **Analyzing**: Content sensitivity analysis
4. **Complete**: Ready for viewing

## 🐛 Troubleshooting

### FFmpeg Not Found
- Ensure FFmpeg is installed and in PATH
- Test with: `ffmpeg -version`

### MongoDB Connection Issues
- Verify connection string
- Check network/firewall settings
- Ensure MongoDB is running (if local)

### Upload Fails
- Check file size limits
- Verify file type is allowed
- Check uploads directory permissions

### Socket.io Connection Issues
- Verify CORS settings
- Check frontend URL in backend `.env`
- Ensure token is being sent correctly

## 🔒 Security Considerations

- Passwords are hashed using bcrypt
- JWT tokens expire after 7 days (configurable)
- File uploads validated for type and size
- Multi-tenant data isolation enforced
- No stack traces in production error responses
- CORS configured for specific origins

## 🚧 Future Enhancements

- Video compression and multiple quality outputs
- CDN integration for video delivery
- Advanced search functionality
- Custom video categories/tags
- Thumbnail generation
- HLS streaming support
- ML-based content moderation integration

## 📝 License

ISC

## 👥 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📧 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ using Node.js, React, and modern web technologies**

