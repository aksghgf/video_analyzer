# Deployment Guide

This guide will help you deploy the **Video Analyzer** application.
- **Frontend**: Deployed on [Vercel](https://vercel.com)
- **Backend**: Deployed on [Render](https://render.com) (using Docker)
- **Database**: [MongoDB Atlas](https://www.mongodb.com/atlas/database)

## Prerequisites
1.  **GitHub Account**: Push this code to a GitHub repository.
2.  **MongoDB Atlas**: Create a free cluster and get the connection string (URI).
3.  **Vercel & Render Accounts**: Sign up for free accounts.

---

## Part 1: Deploy Backend (Render)

We use Docker for the backend to ensure **FFmpeg** is available for video processing.

1.  **Create a New Web Service**
    - Go to [dashboard.render.com](https://dashboard.render.com)
    - Click **New +** -> **Web Service**
    - Connect your GitHub repository.

2.  **Configure Service**
    - **Name**: `video-analyzer-backend` (or similar)
    - **Root Directory**: `backend`
    - **Runtime**: **Docker** (Important! Do not choose Node)
    - **Region**: Choose the one closest to you.
    - **Instance Type**: Free

3.  **Environment Variables**
    Add the following environment variables in the "Environment" tab:
    - `PORT`: `5000`
    - `NODE_ENV`: `production`
    - `MONGODB_URI`: Your MongoDB Atlas connection string (e.g., `mongodb+srv://user:pass@...`)
    - `JWT_SECRET`: A strong random string (e.g., generate one [here](https://generate-secret.vercel.app/32))
    - `FRONTEND_URL`: Leave empty for now (we will update this after frontend deployment).
    - `ALLOWED_VIDEO_TYPES`: `video/mp4,video/quicktime,video/x-msvideo,video/webm`
    - `MAX_FILE_SIZE`: `524288000` (500MB)

4.  **Deploy**
    - Click **Create Web Service**.
    - Wait for the build to finish.
    - **Copy the Backend URL** (e.g., `https://video-analyzer-backend.onrender.com`).

---

## Part 2: Deploy Frontend (Vercel)

1.  **Import Project**
    - Go to [vercel.com/new](https://vercel.com/new)
    - Import your GitHub repository.

2.  **Configure Project**
    - **Framework Preset**: Vite
    - **Root Directory**: Click "Edit" and select `frontend`.
    - **Build Command**: `vite build` (Default)
    - **Output Directory**: `dist` (Default)

3.  **Environment Variables**
    Add the following variable:
    - `VITE_API_URL`: Paste your **Render Backend URL** (e.g., `https://video-analyzer-backend.onrender.com`)
      *Note: Do not add a trailing slash `/`*

4.  **Deploy**
    - Click **Deploy**.
    - Wait for it to finish.
    - **Copy the Frontend URL** (e.g., `https://video-analyzer-frontend.vercel.app`).

---

## Part 3: Final Configuration

1.  **Update Backend CORS**
    - Go back to your **Render Dashboard**.
    - Select your backend service -> **Environment**.
    - Add/Update `FRONTEND_URL` with your **Vercel Frontend URL** (e.g., `https://video-analyzer-frontend.vercel.app`).
    - **Save Changes** (this will trigger a redeploy).

## Important Notes

- **File Uploads**: On Render's free tier, the filesystem is **ephemeral**. This means uploaded videos **will disappear** if the server restarts or redeploys. For production, you should update the code to upload files to cloud storage like AWS S3 or Cloudinary.
- **Cold Starts**: The free tier on Render spins down after inactivity. The first request might take 50+ seconds.
