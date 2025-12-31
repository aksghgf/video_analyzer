# Quick Start Guide

Get the Video Analyzer Platform up and running in 5 minutes!

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js (v18+) installed
- ✅ MongoDB running (local or Atlas connection string)
- ✅ FFmpeg installed and in PATH

### Quick FFmpeg Check

```bash
ffmpeg -version
```

If not installed:
- **Windows**: `choco install ffmpeg` or download from ffmpeg.org
- **macOS**: `brew install ffmpeg`
- **Linux**: `sudo apt-get install ffmpeg`

## Step 1: Backend Setup (2 minutes)

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file (copy from README_ENV_SETUP.md or create manually)
# Minimum required:
# MONGODB_URI=mongodb://localhost:27017/videoanalyzer
# JWT_SECRET=your-secret-key-here

# Start server
npm run dev
```

Backend should be running on `http://localhost:5000`

## Step 2: Frontend Setup (2 minutes)

```bash
# Open new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend should be running on `http://localhost:5173`

## Step 3: Test It Out (1 minute)

1. Open browser to `http://localhost:5173`
2. Click "Register" and create an account
3. You'll be logged in automatically
4. Click "Upload" in the navigation
5. Upload a test video file
6. Watch the real-time processing progress!

## Common Issues

### "FFmpeg not found"
- Install FFmpeg (see Prerequisites)
- Ensure it's in your system PATH
- Restart terminal after installation

### "MongoDB connection error"
- Check MongoDB is running: `mongod --version`
- Verify connection string in `.env`
- For Atlas: Check network access and credentials

### "Port already in use"
- Backend: Change `PORT` in `.env` or kill process on port 5000
- Frontend: Vite will suggest alternative port automatically

### "CORS error"
- Ensure `FRONTEND_URL` in backend `.env` matches frontend URL
- Default: `http://localhost:5173`

## Next Steps

- Read [README.md](./README.md) for full documentation
- Check [USER_MANUAL.md](./USER_MANUAL.md) for usage guide
- Review [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details

## Production Deployment

See [README.md](./README.md) deployment section for:
- MongoDB Atlas setup
- Environment variable configuration
- Frontend deployment (Vercel/Netlify)
- Backend deployment options

---

**That's it!** You should now have a fully functional video management platform running locally.

