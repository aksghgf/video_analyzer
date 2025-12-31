# Environment Variables Setup

Copy this content to create your `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/videoanalyzer
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/videoanalyzer

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# File Upload
MAX_FILE_SIZE=524288000
UPLOAD_PATH=./uploads
ALLOWED_VIDEO_TYPES=video/mp4,video/quicktime,video/x-msvideo,video/webm

# CORS
FRONTEND_URL=http://localhost:5173
```

## Instructions

1. Create a `.env` file in the `backend` directory
2. Copy the above content into the file
3. Update the values as needed:
   - **JWT_SECRET**: Use a strong random string (at least 32 characters)
   - **MONGODB_URI**: Your MongoDB connection string
   - **FRONTEND_URL**: Your frontend URL (for CORS)

## Security Notes

- Never commit `.env` file to version control
- Use different secrets for development and production
- Rotate JWT_SECRET periodically in production

