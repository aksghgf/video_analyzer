# Assumptions and Design Decisions

This document outlines key assumptions made during development and explains important design decisions.

## Assumptions

### Technical Assumptions

1. **FFmpeg Availability**
   - **Assumption**: FFmpeg is installed and available in system PATH
   - **Rationale**: Required for video processing. Users must install it separately.
   - **Impact**: Application won't work without FFmpeg. Clear error messages needed.

2. **MongoDB Connection**
   - **Assumption**: MongoDB is accessible (local or Atlas)
   - **Rationale**: Database is required for all operations
   - **Impact**: Application won't start without database connection

3. **File System Permissions**
   - **Assumption**: Application has read/write permissions to uploads directory
   - **Rationale**: Need to store uploaded files
   - **Impact**: Uploads will fail without proper permissions

4. **Network Configuration**
   - **Assumption**: Frontend and backend can communicate (CORS configured)
   - **Rationale**: Required for API calls and WebSocket connections
   - **Impact**: Cross-origin requests will fail if misconfigured

5. **Browser Support**
   - **Assumption**: Modern browsers with WebSocket and video tag support
   - **Rationale**: Required for real-time updates and video playback
   - **Impact**: Older browsers may not work properly

### Business Logic Assumptions

1. **Content Analysis**
   - **Assumption**: Simulated analysis is sufficient for MVP
   - **Rationale**: Real ML models require significant setup and resources
   - **Impact**: Safety scores are heuristic-based, not ML-based
   - **Future**: Easy to replace with real ML model

2. **Video Processing**
   - **Assumption**: Single quality output is sufficient initially
   - **Rationale**: Multiple qualities add complexity
   - **Impact**: All videos stream at original quality
   - **Future**: Can add transcoding for multiple qualities

3. **User Roles**
   - **Assumption**: Three roles (VIEWER, EDITOR, ADMIN) cover all use cases
   - **Rationale**: Common RBAC pattern, extensible
   - **Impact**: May need additional roles in future

4. **Multi-Tenancy**
   - **Assumption**: Users only need access to their own videos
   - **Rationale**: Standard security practice
   - **Impact**: ADMIN can see all, others see only their own

5. **File Storage**
   - **Assumption**: Local filesystem is acceptable for initial deployment
   - **Rationale**: Simpler setup, no external dependencies
   - **Impact**: Not suitable for horizontal scaling without changes
   - **Future**: Can migrate to S3 easily

## Design Decisions

### Architecture Decisions

#### 1. Monolithic Backend (Not Microservices)

**Decision**: Single Express.js application handles all backend functionality

**Rationale**:
- Simpler deployment and development
- Lower operational overhead
- Easier debugging
- Sufficient for expected scale

**Trade-offs**:
- ✅ Simpler architecture
- ✅ Easier to develop and test
- ❌ Harder to scale individual components
- ❌ Single point of failure

**Future**: Can split into microservices if needed (auth service, video service, etc.)

---

#### 2. RESTful API + WebSocket Hybrid

**Decision**: Use REST for CRUD operations, WebSocket for real-time updates

**Rationale**:
- REST is standard, well-understood
- WebSocket perfect for real-time progress
- Best of both worlds

**Trade-offs**:
- ✅ Standard REST patterns
- ✅ Real-time capabilities
- ❌ Two communication protocols to maintain
- ❌ WebSocket connection management complexity

---

#### 3. JWT Authentication (Not Sessions)

**Decision**: Use JWT tokens instead of server-side sessions

**Rationale**:
- Stateless authentication
- Scalable across multiple servers
- No session storage needed
- Works well with REST APIs

**Trade-offs**:
- ✅ Stateless and scalable
- ✅ No server-side storage
- ❌ Can't revoke tokens easily (need blacklist)
- ❌ Token size larger than session ID

**Future**: Could add refresh tokens for better security

---

#### 4. Context API (Not Redux)

**Decision**: Use React Context API for state management

**Rationale**:
- Simpler for this use case
- Less boilerplate
- Built into React
- Sufficient for current state needs

**Trade-offs**:
- ✅ Simpler setup
- ✅ Less code
- ❌ Can become unwieldy with complex state
- ❌ No time-travel debugging

**Future**: Can migrate to Redux if state becomes complex

---

#### 5. Local File Storage First

**Decision**: Start with local filesystem, design for S3 migration

**Rationale**:
- Faster initial development
- No external dependencies
- Easy to test locally
- Can migrate to S3 later

**Trade-offs**:
- ✅ Simple setup
- ✅ No additional services needed
- ❌ Not suitable for horizontal scaling
- ❌ Single server limitation

**Future**: Abstract storage layer to support S3 easily

---

### Technology Decisions

#### 1. MongoDB (Not PostgreSQL)

**Decision**: Use MongoDB for database

**Rationale**:
- Flexible schema for video metadata
- Easy to add new fields
- Good for document-based data
- Native JSON support

**Trade-offs**:
- ✅ Flexible schema
- ✅ Easy to evolve
- ❌ Less ACID guarantees
- ❌ Different query language

**Alternative Considered**: PostgreSQL - would work but less flexible for metadata

---

#### 2. FFmpeg (Not Cloud Processing)

**Decision**: Use FFmpeg directly instead of cloud video processing services

**Rationale**:
- No external API dependencies
- Full control over processing
- No per-video costs
- Can run on any server

**Trade-offs**:
- ✅ No external dependencies
- ✅ Full control
- ❌ Requires FFmpeg installation
- ❌ Server must handle processing load

**Alternative Considered**: AWS MediaConvert, Cloudinary - more expensive, external dependency

---

#### 3. Multer (Not Direct S3 Upload)

**Decision**: Upload to server first, then process

**Rationale**:
- Simpler implementation
- Can validate before processing
- Works with local storage
- Can add S3 later

**Trade-offs**:
- ✅ Simpler flow
- ✅ Server-side validation
- ❌ Server handles upload bandwidth
- ❌ Slower for large files

**Future**: Could add direct-to-S3 uploads with presigned URLs

---

#### 4. TailwindCSS (Not CSS Modules)

**Decision**: Use TailwindCSS for styling

**Rationale**:
- Rapid UI development
- Consistent design system
- Utility-first approach
- Good documentation

**Trade-offs**:
- ✅ Fast development
- ✅ Consistent styling
- ❌ Larger CSS bundle (can be purged)
- ❌ Learning curve

---

### Security Decisions

#### 1. Password Hashing: bcrypt with 12 Rounds

**Decision**: Use bcrypt with 12 salt rounds

**Rationale**:
- Industry standard
- Good balance of security and performance
- Built-in salt generation

**Trade-offs**:
- ✅ Secure
- ✅ Standard library
- ❌ Slower than faster algorithms (acceptable trade-off)

---

#### 2. Multi-Tenant Enforcement at Query Level

**Decision**: Filter by user ID in every database query

**Rationale**:
- Defense in depth
- Can't accidentally forget to filter
- Works at database level

**Trade-offs**:
- ✅ Very secure
- ✅ Consistent enforcement
- ❌ Must remember to add to every query

---

#### 3. Role Checks in Middleware

**Decision**: Check roles in route middleware

**Rationale**:
- Centralized authorization
- Easy to apply to routes
- Clear and explicit

**Trade-offs**:
- ✅ Centralized logic
- ✅ Easy to understand
- ❌ Must remember to add to routes

---

### Processing Decisions

#### 1. Asynchronous Background Processing

**Decision**: Process videos in background, don't block upload response

**Rationale**:
- Better user experience
- Upload completes quickly
- Processing can take time

**Trade-offs**:
- ✅ Fast upload response
- ✅ Better UX
- ❌ More complex error handling
- ❌ Need progress tracking

---

#### 2. Simulated Content Analysis

**Decision**: Use heuristics instead of real ML model

**Rationale**:
- ML models require significant setup
- Heuristics demonstrate the flow
- Easy to replace with real model

**Trade-offs**:
- ✅ Works immediately
- ✅ Demonstrates architecture
- ❌ Not real analysis
- ❌ May need adjustment

**Future**: Replace with real ML model or API (e.g., AWS Rekognition, Google Video Intelligence)

---

#### 3. Single Processing Pipeline

**Decision**: Process one video at a time per instance

**Rationale**:
- Simpler implementation
- Sufficient for initial scale
- Can add queue later

**Trade-offs**:
- ✅ Simple
- ✅ Works for small scale
- ❌ Doesn't scale well
- ❌ Blocking for multiple uploads

**Future**: Add job queue (Redis/Bull) for parallel processing

---

### UI/UX Decisions

#### 1. Real-Time Progress Updates

**Decision**: Show live processing progress via WebSocket

**Rationale**:
- Better user experience
- Users know what's happening
- Reduces support questions

**Trade-offs**:
- ✅ Great UX
- ✅ Transparent process
- ❌ More complex implementation
- ❌ WebSocket connection management

---

#### 2. Status Badges

**Decision**: Color-coded status badges throughout UI

**Rationale**:
- Quick visual feedback
- Easy to scan
- Standard UI pattern

**Trade-offs**:
- ✅ Clear visual feedback
- ✅ Easy to understand
- ❌ Need to maintain consistency

---

#### 3. Pagination (Not Infinite Scroll)

**Decision**: Use pagination for video lists

**Rationale**:
- Better for large lists
- Users know how many videos
- Easier to navigate

**Trade-offs**:
- ✅ Better for large datasets
- ✅ Clear navigation
- ❌ More clicks to see all

---

## Future Considerations

### Scalability

- **Current**: Single server, local storage
- **Future**: Horizontal scaling, S3 storage, CDN, load balancer

### Performance

- **Current**: Synchronous processing, no caching
- **Future**: Job queue, Redis caching, database indexing optimization

### Features

- **Current**: Basic upload, process, stream
- **Future**: Multiple qualities, thumbnails, HLS streaming, advanced search

### Security

- **Current**: Basic RBAC, JWT auth
- **Future**: Refresh tokens, rate limiting, audit logs, 2FA

---

## Conclusion

These assumptions and design decisions were made to balance:
- **Development Speed**: Get to working product quickly
- **Simplicity**: Easy to understand and maintain
- **Scalability Path**: Can evolve to handle growth
- **Production Readiness**: Secure and reliable

The architecture is designed to be **extensible** - most decisions can be evolved as requirements change.

