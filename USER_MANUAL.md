# User Manual

Complete guide for using the Video Analyzer Platform.

## Table of Contents

1. [Getting Started](#getting-started)
2. [Account Management](#account-management)
3. [Uploading Videos](#uploading-videos)
4. [Viewing Videos](#viewing-videos)
5. [Managing Videos](#managing-videos)
6. [Understanding Statuses](#understanding-statuses)
7. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Accessing the Platform

1. Open your web browser
2. Navigate to the platform URL (e.g., `http://localhost:5173`)
3. You'll see the login page

### First-Time Setup

1. Click "Don't have an account? Register"
2. Fill in the registration form:
   - **Username**: Choose a unique username (3-30 characters)
   - **Email**: Enter your email address
   - **Password**: Create a password (minimum 6 characters)
3. Click "Register"
4. You'll be automatically logged in and redirected to the dashboard

---

## Account Management

### Logging In

1. Enter your email address
2. Enter your password
3. Click "Sign in"
4. You'll be redirected to the dashboard

### Logging Out

1. Click the "Logout" button in the top-right corner
2. You'll be redirected to the login page

### Your Profile

- Your username and role are displayed in the top navigation bar
- Role determines what actions you can perform:
  - **VIEWER**: Can view videos assigned to you
  - **EDITOR**: Can upload and manage your own videos
  - **ADMIN**: Full access to all videos

---

## Uploading Videos

### Supported Formats

- MP4 (`.mp4`)
- QuickTime (`.mov`)
- AVI (`.avi`)
- WebM (`.webm`)

### File Size Limits

- Maximum file size: 500MB (may vary by configuration)
- Larger files may take longer to upload and process

### Upload Process

1. **Navigate to Upload Page**
   - Click "Upload" in the navigation menu
   - Or click "Upload your first video" from the dashboard

2. **Select Video File**
   - Click "Select Video File" or drag and drop
   - Choose your video file from your computer

3. **Upload**
   - Click "Upload Video" button
   - Watch the upload progress bar

4. **Processing**
   - After upload, processing begins automatically
   - You'll see real-time progress updates:
     - **Validating**: Checking file format and extracting metadata
     - **Storing**: Preparing video for streaming
     - **Analyzing**: Running content sensitivity analysis
     - **Complete**: Video is ready!

5. **Completion**
   - When processing completes, you'll see the final status
   - You'll be automatically redirected to the video detail page

### Upload Tips

- Ensure stable internet connection for large files
- Don't close the browser during upload
- Processing may take several minutes depending on file size
- You can navigate away and return later - processing continues in background

---

## Viewing Videos

### Dashboard

The dashboard provides an overview of your videos:

- **Total Videos**: Count of all your videos
- **Processing**: Videos currently being processed
- **Safe**: Videos marked as safe
- **Flagged**: Videos that need review
- **Recent Videos Table**: Latest uploads with key information

### Video Library

Access all your videos with filtering options:

1. **Navigate to Library**
   - Click "Video Library" in the navigation menu

2. **Filter Videos**
   - **Status**: Filter by processing status
   - **Safety Status**: Filter by safe/flagged
   - **Sort By**: Sort by upload date, size, or duration
   - **Order**: Ascending or descending

3. **Browse Results**
   - View video list in table format
   - See status badges, file sizes, and upload dates
   - Click on a video name to view details

4. **Pagination**
   - Use "Previous" and "Next" buttons to navigate pages
   - View total count and current page range

### Video Detail Page

View complete information about a video:

1. **Access Video**
   - Click on any video from dashboard or library
   - Or navigate directly to `/videos/:id`

2. **Video Player**
   - If processing is complete, video player appears
   - Use standard video controls (play, pause, volume, fullscreen)
   - Video streams efficiently using range requests

3. **Video Information**
   - **File Size**: Size of the uploaded file
   - **Duration**: Video length
   - **Format**: Video file type
   - **Uploaded**: Upload date and time

4. **Metadata** (if available)
   - **Resolution**: Video dimensions (width × height)
   - **Codec**: Video codec used
   - **Safety Score**: Content analysis score (0-100)

5. **Status Badge**
   - Color-coded status indicator
   - Shows current processing state or safety status

---

## Managing Videos

### Viewing Video Details

- Click on any video name to view full details
- See all metadata and processing information
- Watch the video if processing is complete

### Deleting Videos

1. Navigate to the video detail page
2. Click the "Delete" button (top-right)
3. Confirm deletion in the popup
4. Video and file are permanently removed
5. You'll be redirected to the video library

**Note**: Only EDITOR and ADMIN roles can delete videos. Users can only delete their own videos (unless ADMIN).

---

## Understanding Statuses

### Processing Statuses

**Pending** (Gray)
- Video uploaded, waiting to start processing

**Processing** (Yellow)
- Currently being validated or prepared

**Analyzing** (Yellow)
- Content sensitivity analysis in progress

**Safe** (Green)
- Processing complete, content marked as safe
- Video is ready to watch

**Flagged** (Red)
- Processing complete, content needs review
- Video is ready to watch but may require attention

**Failed** (Red)
- Processing encountered an error
- Video may need to be re-uploaded

### Safety Status

**Safe** (Green Badge)
- Content analysis determined video is safe
- Safety score typically 70-100

**Flagged** (Red Badge)
- Content analysis flagged video for review
- Safety score typically below 70

### Progress Indicators

During processing, you'll see:
- **Progress Bar**: Visual indicator (0-100%)
- **Step Label**: Current processing stage
- **Status Message**: Description of current activity

---

## Troubleshooting

### Upload Issues

**Problem**: Upload fails immediately
- **Solution**: Check file size (must be under limit)
- **Solution**: Verify file is a supported video format
- **Solution**: Check internet connection

**Problem**: Upload stuck at certain percentage
- **Solution**: Wait a few minutes - large files take time
- **Solution**: Refresh page and check video library
- **Solution**: Try uploading again if it fails

### Processing Issues

**Problem**: Video stuck in "Processing" status
- **Solution**: Processing can take 5-15 minutes for large files
- **Solution**: Check if processing step is updating
- **Solution**: Contact support if stuck for over 30 minutes

**Problem**: Video shows "Failed" status
- **Solution**: File may be corrupted - try re-uploading
- **Solution**: Check file format is supported
- **Solution**: Try a different video file

### Playback Issues

**Problem**: Video won't play
- **Solution**: Ensure processing is complete (status: Safe or Flagged)
- **Solution**: Check browser supports video format
- **Solution**: Try refreshing the page
- **Solution**: Try a different browser

**Problem**: Video plays but is choppy
- **Solution**: Check internet connection speed
- **Solution**: Wait for video to buffer
- **Solution**: Try lower quality if available

### Authentication Issues

**Problem**: Can't log in
- **Solution**: Verify email and password are correct
- **Solution**: Check if account exists (try registering)
- **Solution**: Clear browser cache and cookies
- **Solution**: Try incognito/private browsing mode

**Problem**: Logged out unexpectedly
- **Solution**: Token may have expired - log in again
- **Solution**: Check if browser cleared localStorage
- **Solution**: Ensure cookies are enabled

### Access Issues

**Problem**: Can't see upload button
- **Solution**: Your role may be VIEWER - contact admin to upgrade
- **Solution**: Check if you're logged in

**Problem**: Can't delete video
- **Solution**: Only EDITOR and ADMIN can delete
- **Solution**: You can only delete your own videos (unless ADMIN)
- **Solution**: Contact admin if you need video deleted

---

## Best Practices

### Uploading

- Use compressed video files when possible
- Ensure stable internet before uploading large files
- Don't upload multiple large files simultaneously
- Wait for processing to complete before uploading next video

### Organization

- Use descriptive filenames before uploading
- Check video library regularly
- Delete unwanted videos to save space
- Filter and sort to find videos quickly

### Security

- Keep your password secure
- Don't share your account credentials
- Log out when using shared computers
- Report suspicious activity

---

## Keyboard Shortcuts

Currently, the platform doesn't have keyboard shortcuts, but standard browser shortcuts work:
- `Ctrl/Cmd + R`: Refresh page
- `Ctrl/Cmd + F`: Search page
- `Backspace`: Go back (in some browsers)

---

## Getting Help

### Support Resources

- Check this user manual first
- Review troubleshooting section
- Contact your system administrator
- Check platform status/announcements

### Reporting Issues

When reporting issues, include:
- What you were trying to do
- What happened instead
- Error messages (if any)
- Browser and version
- Steps to reproduce

---

## Frequently Asked Questions

**Q: How long does processing take?**
A: Typically 2-10 minutes depending on file size. Very large files may take longer.

**Q: Can I upload multiple videos at once?**
A: Currently, upload one video at a time. Wait for processing to complete before uploading the next.

**Q: What happens if I close the browser during upload?**
A: Upload may continue, but it's best to keep the browser open until upload completes.

**Q: Can I download my videos?**
A: Currently, streaming only. Download functionality may be added in future updates.

**Q: Why is my video flagged?**
A: Content analysis detected potentially sensitive content. Review the video and contact admin if needed.

**Q: Can I change my role?**
A: Only administrators can change user roles. Contact your admin.

**Q: Where are my videos stored?**
A: Videos are stored securely on the server. Only you (and admins) can access your videos.

---

**Last Updated**: 2024

For technical documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) and [ARCHITECTURE.md](./ARCHITECTURE.md).

