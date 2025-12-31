# API Documentation

Complete API reference for the Video Analyzer Platform.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "EDITOR"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `400`: Validation error or user already exists
- `500`: Server error

---

### Login

Authenticate and receive JWT token.

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "EDITOR"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses:**
- `401`: Invalid credentials
- `400`: Missing email or password

---

### Get Current User

Get authenticated user's profile.

**Endpoint:** `GET /api/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "User profile retrieved",
  "data": {
    "user": {
      "id": "507f1f77bcf86cd799439011",
      "username": "johndoe",
      "email": "john@example.com",
      "role": "EDITOR",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401`: Not authenticated

---

## Video Endpoints

### Upload Video

Upload a new video file. Requires EDITOR or ADMIN role.

**Endpoint:** `POST /api/videos`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Request Body (Form Data):**
- `video`: Video file (multipart/form-data)

**Response (201):**
```json
{
  "success": true,
  "message": "Video uploaded successfully. Processing started.",
  "data": {
    "video": {
      "id": "507f1f77bcf86cd799439011",
      "filename": "1234567890-userid-video.mp4",
      "originalName": "video.mp4",
      "size": 52428800,
      "status": "pending",
      "uploadedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400`: No file provided or invalid file type
- `401`: Not authenticated
- `403`: Insufficient permissions
- `413`: File too large

**File Requirements:**
- Max size: 500MB (configurable)
- Allowed types: video/mp4, video/quicktime, video/x-msvideo, video/webm

---

### Get All Videos

Retrieve paginated list of videos. Multi-tenant: users only see their own videos (unless ADMIN).

**Endpoint:** `GET /api/videos`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (pending, processing, analyzing, safe, flagged, failed)
- `safetyStatus` (optional): Filter by safety status (safe, flagged)
- `sortBy` (optional): Sort field (uploadedAt, size, duration) - default: uploadedAt
- `sortOrder` (optional): Sort direction (asc, desc) - default: desc
- `page` (optional): Page number - default: 1
- `limit` (optional): Items per page - default: 10

**Example:**
```
GET /api/videos?status=safe&safetyStatus=safe&sortBy=uploadedAt&sortOrder=desc&page=1&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "message": "Videos retrieved successfully",
  "data": {
    "videos": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "filename": "video.mp4",
        "originalName": "My Video.mp4",
        "size": 52428800,
        "mimeType": "video/mp4",
        "duration": 120,
        "status": "safe",
        "safetyStatus": "safe",
        "safetyScore": 85,
        "processingProgress": 100,
        "processingStep": "complete",
        "metadata": {
          "width": 1920,
          "height": 1080,
          "bitrate": 5000000,
          "codec": "h264"
        },
        "user": {
          "_id": "507f1f77bcf86cd799439012",
          "username": "johndoe",
          "email": "john@example.com"
        },
        "uploadedAt": "2024-01-01T00:00:00.000Z",
        "processedAt": "2024-01-01T00:01:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

**Error Responses:**
- `401`: Not authenticated

---

### Get Single Video

Get detailed information about a specific video.

**Endpoint:** `GET /api/videos/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Video retrieved successfully",
  "data": {
    "video": {
      "_id": "507f1f77bcf86cd799439011",
      "filename": "video.mp4",
      "originalName": "My Video.mp4",
      "path": "./uploads/1234567890-userid-video.mp4",
      "size": 52428800,
      "mimeType": "video/mp4",
      "duration": 120,
      "status": "safe",
      "safetyStatus": "safe",
      "safetyScore": 85,
      "processingProgress": 100,
      "processingStep": "complete",
      "metadata": {
        "width": 1920,
        "height": 1080,
        "bitrate": 5000000,
        "codec": "h264"
      },
      "user": {
        "_id": "507f1f77bcf86cd799439012",
        "username": "johndoe",
        "email": "john@example.com"
      },
      "uploadedAt": "2024-01-01T00:00:00.000Z",
      "processedAt": "2024-01-01T00:01:00.000Z"
    }
  }
}
```

**Error Responses:**
- `401`: Not authenticated
- `404`: Video not found or access denied

---

### Stream Video

Stream video with HTTP range request support.

**Endpoint:** `GET /api/videos/:id/stream`

**Headers:**
```
Authorization: Bearer <token>
Range: bytes=0-1023  (optional)
```

**Response (200 or 206):**

- **Without Range header:** Returns entire file (200)
- **With Range header:** Returns partial content (206)

**Response Headers:**
```
Content-Type: video/mp4
Content-Length: <file-size>
Accept-Ranges: bytes
Content-Range: bytes 0-1023/<total-size>  (if range requested)
```

**Error Responses:**
- `401`: Not authenticated
- `404`: Video not found or file missing

**Usage Example:**
```html
<video controls>
  <source src="/api/videos/507f1f77bcf86cd799439011/stream" type="video/mp4">
</video>
```

---

### Delete Video

Delete a video. Requires EDITOR or ADMIN role. Users can only delete their own videos (unless ADMIN).

**Endpoint:** `DELETE /api/videos/:id`

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Video deleted successfully"
}
```

**Error Responses:**
- `401`: Not authenticated
- `403`: Insufficient permissions
- `404`: Video not found

---

## WebSocket Events

### Connection

Connect to Socket.io server with authentication:

```javascript
const socket = io('http://localhost:5000', {
  auth: { token: 'your-jwt-token' }
});
```

### Events Emitted by Server

#### video-progress

Emitted when video processing progress updates.

**Event:** `video-progress`

**Payload:**
```json
{
  "videoId": "507f1f77bcf86cd799439011",
  "progress": 75,
  "step": "analyzing",
  "message": "Analyzing content sensitivity...",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "safetyStatus": "safe",  // (optional, only on completion)
  "safetyScore": 85        // (optional, only on completion)
}
```

**Step Values:**
- `pending`: Waiting to start
- `validating`: Validating video file
- `validated`: Video validated
- `storing`: Preparing for streaming
- `stored`: Ready for streaming
- `analyzing`: Analyzing content
- `analyzed`: Analysis complete
- `finalizing`: Finalizing
- `complete`: Processing complete
- `failed`: Processing failed

### Events Sent by Client

#### subscribe-video

Subscribe to progress updates for a specific video.

**Event:** `subscribe-video`

**Payload:**
```javascript
socket.emit('subscribe-video', '507f1f77bcf86cd799439011');
```

#### unsubscribe-video

Unsubscribe from progress updates for a specific video.

**Event:** `unsubscribe-video`

**Payload:**
```javascript
socket.emit('unsubscribe-video', '507f1f77bcf86cd799439011');
```

---

## Error Response Format

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message describing what went wrong"
}
```

**Status Codes:**
- `400`: Bad Request (validation errors, missing fields)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not Found (resource doesn't exist)
- `413`: Payload Too Large (file too big)
- `500`: Internal Server Error

---

## Rate Limiting

Currently not implemented, but recommended for production:
- Use `express-rate-limit` middleware
- Configure per-route or global limits

---

## Pagination

List endpoints support pagination:

- `page`: Page number (1-indexed)
- `limit`: Items per page
- Response includes `pagination` object with:
  - `page`: Current page
  - `limit`: Items per page
  - `total`: Total items
  - `pages`: Total pages

---

## Multi-Tenant Behavior

- Users can only access their own videos
- ADMIN role can access all videos
- Enforced at database query level
- Video ownership checked on all operations

---

## Content Processing Pipeline

1. **Upload**: File saved to disk
2. **Validating**: FFmpeg validates and extracts metadata
3. **Storing**: Prepare for streaming
4. **Analyzing**: Content sensitivity analysis
5. **Complete**: Status set to `safe` or `flagged`

Progress updates sent via WebSocket throughout the process.

