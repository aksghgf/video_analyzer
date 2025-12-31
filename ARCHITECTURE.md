# Architecture Overview

## System Architecture

The Video Analyzer Platform follows a modern, scalable architecture with clear separation of concerns.

```
┌─────────────────┐
│   React Frontend │
│   (Port 5173)    │
└────────┬─────────┘
         │ HTTP/WebSocket
         │
┌────────▼─────────┐
│  Express Backend │
│   (Port 5000)    │
└────────┬─────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│MongoDB│ │FFmpeg │
│       │ │       │
└───────┘ └───────┘
```

## Backend Architecture

### Layer Structure

```
┌─────────────────────────────────────┐
│         Routes Layer                │  ← API endpoints, route definitions
├─────────────────────────────────────┤
│       Controllers Layer             │  ← Request handling, response formatting
├─────────────────────────────────────┤
│        Services Layer               │  ← Business logic, video processing
├─────────────────────────────────────┤
│         Models Layer                │  ← Database schemas, data validation
├─────────────────────────────────────┤
│      Middleware Layer               │  ← Auth, error handling, validation
└─────────────────────────────────────┘
```

### Key Components

#### 1. Authentication & Authorization

**JWT-based Authentication:**
- Tokens issued on login/register
- Token stored in localStorage (frontend)
- Token validated on protected routes
- Token expiration: 7 days (configurable)

**Role-Based Access Control (RBAC):**
- **VIEWER**: Read-only access
- **EDITOR**: Upload and manage own videos
- **ADMIN**: Full system access

**Middleware Chain:**
```
Request → requireAuth → requireRole → Controller
```

#### 2. Multi-Tenant Data Isolation

**Implementation:**
- User ID attached to all video documents
- Database queries filtered by user ID
- ADMIN role bypasses filtering
- Enforced at query level, not application level

**Example Query:**
```javascript
const query = { _id: videoId };
if (req.user.role !== 'ADMIN') {
  query.user = req.user.id;
}
const video = await Video.findOne(query);
```

#### 3. Video Processing Pipeline

**Asynchronous Processing:**
1. Upload → File saved to disk
2. Background job triggered
3. Real-time progress via Socket.io
4. Status updates in database

**Processing Stages:**
```
pending → processing → analyzing → safe|flagged
```

**FFmpeg Integration:**
- Metadata extraction (duration, resolution, codec)
- File validation
- Future: transcoding, thumbnail generation

**Content Analysis:**
- Currently simulated with heuristics
- Ready for ML model integration
- Returns safety score (0-100) and status

#### 4. File Storage

**Current Implementation:**
- Local filesystem storage (`./uploads/`)
- Filename format: `timestamp-userId-originalname`
- File path stored in database

**Future Scalability:**
- S3-compatible storage support
- CDN integration
- Multiple quality versions

#### 5. Real-Time Communication

**Socket.io Architecture:**
- User-specific rooms: `user:${userId}`
- Video-specific rooms: `video:${videoId}`
- Authenticated connections only
- Progress events: `video-progress`

**Event Flow:**
```
Processing Service → Socket.io → Client
```

## Frontend Architecture

### Component Structure

```
App
├── AuthProvider (Context)
├── SocketProvider (Context)
├── Router
    ├── Login
    ├── Register
    ├── Dashboard
    ├── Upload
    ├── VideoLibrary
    └── VideoDetail
```

### State Management

**Context API:**
- `AuthContext`: User authentication state
- `SocketContext`: WebSocket connection and video progress

**Local State:**
- Component-level state for UI
- React hooks for data fetching

### Routing

**Protected Routes:**
- `PrivateRoute` component checks authentication
- Role-based route protection
- Redirects to login if unauthenticated

### Real-Time Updates

**Socket.io Client:**
- Connects on authentication
- Subscribes to video progress
- Updates UI reactively

## Data Flow

### Video Upload Flow

```
1. User selects file
   ↓
2. Frontend uploads via POST /api/videos
   ↓
3. Backend saves file, creates DB record
   ↓
4. Background processing starts
   ↓
5. Socket.io emits progress updates
   ↓
6. Frontend receives updates, updates UI
   ↓
7. Processing completes, status updated
```

### Video Streaming Flow

```
1. User requests video
   ↓
2. Frontend requests GET /api/videos/:id/stream
   ↓
3. Backend checks authentication & ownership
   ↓
4. Backend reads file, supports Range header
   ↓
5. Video streamed to browser
   ↓
6. Browser video player handles playback
```

## Security Architecture

### Authentication Flow

```
1. User submits credentials
   ↓
2. Backend validates, generates JWT
   ↓
3. Token returned to frontend
   ↓
4. Token stored in localStorage
   ↓
5. Token included in all API requests
   ↓
6. Backend validates token on each request
```

### Authorization Checks

**Route Level:**
- `requireAuth`: Validates JWT token
- `requireRole`: Checks user role

**Data Level:**
- Multi-tenant filtering
- Ownership verification
- Role-based access

### Security Best Practices

- Passwords hashed with bcrypt (12 rounds)
- JWT secrets stored in environment variables
- File upload validation (type, size)
- CORS configured for specific origins
- No stack traces in production
- Input validation on all endpoints

## Database Schema

### User Model

```javascript
{
  username: String (unique, required)
  email: String (unique, required)
  password: String (hashed, required)
  role: String (enum: VIEWER, EDITOR, ADMIN)
  createdAt: Date
}
```

### Video Model

```javascript
{
  filename: String
  originalName: String
  path: String
  size: Number
  mimeType: String
  duration: Number
  status: String (enum: pending, processing, analyzing, safe, flagged, failed)
  processingProgress: Number (0-100)
  processingStep: String
  safetyStatus: String (enum: safe, flagged)
  safetyScore: Number (0-100)
  user: ObjectId (ref: User)
  metadata: {
    width: Number
    height: Number
    bitrate: Number
    codec: String
  }
  uploadedAt: Date
  processedAt: Date
}
```

### Indexes

- `user` + `uploadedAt`: Efficient user video queries
- `user` + `status`: Filter by status
- `user` + `safetyStatus`: Filter by safety

## API Design Principles

### RESTful Conventions

- Resource-based URLs
- HTTP methods: GET, POST, DELETE
- Status codes: 200, 201, 400, 401, 403, 404, 500
- Consistent response format

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## Scalability Considerations

### Current Limitations

- Single server instance
- Local file storage
- Synchronous processing (one video at a time per instance)

### Future Improvements

**Horizontal Scaling:**
- Stateless API servers
- Shared file storage (S3)
- Message queue for processing (Redis/RabbitMQ)
- Load balancer

**Processing Optimization:**
- Worker pool for video processing
- Queue-based job processing
- Parallel processing support

**Database:**
- Read replicas for queries
- Sharding for large datasets
- Caching layer (Redis)

**CDN Integration:**
- Video delivery via CDN
- Edge caching
- Geographic distribution

## Error Handling

### Global Error Handler

- Catches all unhandled errors
- Formats consistent error responses
- Logs errors for debugging
- Hides stack traces in production

### Error Types

- **Validation Errors**: 400 Bad Request
- **Authentication Errors**: 401 Unauthorized
- **Authorization Errors**: 403 Forbidden
- **Not Found**: 404 Not Found
- **Server Errors**: 500 Internal Server Error

## Testing Strategy

### Unit Tests

- Individual functions and utilities
- Mocked dependencies
- Fast execution

### Integration Tests

- API endpoint testing
- Database interactions
- Authentication flows

### E2E Tests (Future)

- Full user workflows
- Browser automation
- Real environment testing

## Deployment Architecture

### Development

```
Frontend (Vite Dev Server) → Backend (Node.js) → MongoDB (Local/Atlas)
```

### Production

```
CDN/Vercel → Backend (Cloud) → MongoDB Atlas
                ↓
            File Storage (S3)
```

### Environment Variables

- Separate `.env` files per environment
- Secrets stored securely
- Configuration via environment variables

## Monitoring & Logging

### Current Implementation

- Console logging
- Error logging
- Request/response logging

### Production Recommendations

- Structured logging (Winston, Pino)
- Error tracking (Sentry)
- Performance monitoring (New Relic, Datadog)
- Health check endpoints

## Design Decisions

### Why JWT?

- Stateless authentication
- Scalable across multiple servers
- No session storage required

### Why Socket.io?

- Real-time bidirectional communication
- Automatic reconnection
- Room-based messaging
- WebSocket fallback

### Why MongoDB?

- Flexible schema for video metadata
- Easy to add new fields
- Good performance for read-heavy workloads
- Native JSON support

### Why Local Storage First?

- Simpler initial setup
- No external dependencies
- Easy migration to S3 later
- Good for development/testing

### Why FFmpeg?

- Industry standard
- Comprehensive video processing
- Cross-platform
- Extensive format support

---

This architecture provides a solid foundation for a production video management platform while maintaining flexibility for future enhancements.

