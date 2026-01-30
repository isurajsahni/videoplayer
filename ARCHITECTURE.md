# System Architecture Documentation

## Overview

StreamFlow is a web-based video streaming platform that implements a **rolling buffer mechanism** to minimize storage and optimize streaming performance. The system only retains ±60 seconds of video segments at any given time.

## Architecture Diagram

```
┌─────────────┐
│   Browser   │
│   (User)    │
└──────┬──────┘
       │ Paste URL
       ▼
┌─────────────────────────┐
│   Frontend (React)      │
│  ┌───────────────────┐  │
│  │ Video Player UI   │  │
│  │ URL Input         │  │
│  │ Buffer Monitor    │  │
│  └───────────────────┘  │
└──────┬──────────────────┘
       │ HTTP/JSON
       ▼
┌─────────────────────────┐
│   Backend (Express)     │
│  ┌───────────────────┐  │
│  │ Session Manager   │  │
│  │ URL Validator     │  │
│  │ Timeline Control  │  │
│  └───────────────────┘  │
└──────┬──────────────────┘
       │
       ├──► ┌─────────────────────────┐
       │    │ Segment Flow Controller │
       │    │  • Manage ±60s window   │
       │    │  • Pre-fetch logic      │
       │    └─────────────────────────┘
       │
       └──► ┌─────────────────────────┐
            │ Temporary Cache         │
            │  • In-memory storage    │
            │  • 120s max duration    │
            └────┬────────────────────┘
                 │
                 ▼
            ┌─────────────────────────┐
            │ Garbage Collector       │
            │  • Auto-delete expired  │
            │  • Cleanup on update    │
            └─────────────────────────┘
```

## Component Details

### 1. Frontend Layer (React + Vite)

**Purpose**: User interface and video playback

**Key Components**:
- `App.jsx`: Main application state and API orchestration
- `Hero.jsx`: Landing page with URL input
- `VideoPlayer.jsx`: HLS-compatible video player
- `BufferInfo.jsx`: Real-time buffer visualization

**Responsibilities**:
- Capture user input (video URL)
- Initialize playback sessions via API
- Render video using hls.js
- Display buffer status in real-time
- Send playback position updates

**Technology**:
- React 18 (UI framework)
- hls.js (HLS streaming)
- Tailwind CSS (styling)
- Vite (build tool)

### 2. Backend Layer (Node.js + Express)

**Purpose**: API server and session management

**Key Modules**:
- Session Manager
- URL Validator
- Buffer Controller
- Garbage Collector

**Responsibilities**:
- Validate video URLs
- Create and manage playback sessions
- Track playback position
- Calculate rolling buffer window
- Clean up expired segments
- Provide session statistics

**API Endpoints**:
```
POST   /api/play              - Initialize session
POST   /api/update-position   - Update playback time
GET    /api/session/:id       - Get session status
DELETE /api/session/:id       - End session
GET    /api/health            - Health check
GET    /api/stats             - System statistics
```

### 3. Rolling Buffer System

**Concept**: Only maintain video segments within a sliding time window

**Buffer Window Calculation**:
```javascript
bufferWindow = {
  start: max(0, currentTime - 60),  // Previous 60s
  end: currentTime + 60              // Next 60s
}
```

**Segment Management**:
1. Track current playback position
2. Calculate buffer boundaries
3. Pre-fetch upcoming segments
4. Delete segments outside window

**Advantages**:
- Minimal memory footprint
- Constant storage usage (120s max)
- No permanent file storage
- Automatic cleanup

## Data Flow

### Session Initialization Flow

```
1. User enters video URL
   ↓
2. Frontend validates input
   ↓
3. POST /api/play request
   ↓
4. Backend validates URL format
   ↓
5. Create PlaybackSession
   ↓
6. Initialize buffer (0-120s)
   ↓
7. Return session ID + status
   ↓
8. Frontend receives response
   ↓
9. Initialize video player
   ↓
10. Begin playback
```

### Playback Update Flow

```
Video plays → timeupdate event
   ↓
Every 5 seconds:
   ↓
POST /api/update-position
   ↓
Backend calculates new window
   ↓
Garbage collection runs
   ↓
Delete expired segments
   ↓
Pre-fetch new segments
   ↓
Return buffer status
   ↓
Frontend updates UI
```

## Session Management

### Session Lifecycle

```
Created → Active → Inactive → Expired → Deleted
   ↓         ↓         ↓          ↓
   0s      <30min   >30min    Cleanup
```

### Session Data Structure

```javascript
{
  id: "uuid-v4",
  videoUrl: "https://...",
  currentTime: 0,
  bufferWindow: { start: 0, end: 120 },
  segments: Map<segmentId, segment>,
  createdAt: timestamp,
  lastAccessedAt: timestamp,
  isActive: true
}
```

### Cleanup Strategy

1. **Active Cleanup**: On every position update
   - Remove segments outside ±60s window
   
2. **Passive Cleanup**: Every 5 minutes
   - Remove sessions inactive >30 minutes
   - Clear all associated segments

## Segment Management

### Segment Structure

```javascript
{
  id: "seg_123",
  timestamp: 30,      // Position in video (seconds)
  addedAt: timestamp  // When segment was cached
}
```

### Garbage Collection Algorithm

```javascript
function cleanupExpiredSegments() {
  for (segment in segments) {
    if (segment.timestamp < bufferWindow.start ||
        segment.timestamp > bufferWindow.end) {
      delete segment;
    }
  }
}
```

### Buffer Window Visualization

```
Video Timeline: |================================|
                     
Buffer Window:       [----120s window----]
                     ^         ^         ^
                     |         |         |
                  -60s      0s (now)   +60s
                     
Deleted:   [XXXXX]                         [XXXXX]
           (old)                           (future)
```

## Performance Characteristics

### Memory Usage

- **Per Session**: ~1-5 MB (120 seconds of segments)
- **Max Sessions**: Limited by available RAM
- **Cleanup Interval**: 5 minutes
- **Session Timeout**: 30 minutes

### Network Efficiency

- **Segment Size**: Typically 2-10 seconds per chunk
- **Pre-fetch**: Always 60s ahead
- **Buffer**: Always 60s behind
- **Overhead**: Minimal (only metadata tracked)

## Security Considerations

### Current Implementation

- No authentication (demo purposes)
- CORS enabled for all origins
- No video storage or caching
- No DRM or encryption

### Production Recommendations

- Implement user authentication
- Rate limiting on API endpoints
- Secure session management
- HTTPS enforcement
- API key validation
- Input sanitization
- CORS restriction to specific origins

## Scalability

### Horizontal Scaling

```
Load Balancer
     ↓
[API Server 1] [API Server 2] [API Server 3]
     ↓              ↓              ↓
[Redis Session Store] (shared state)
```

### Vertical Scaling

- Increase RAM for more concurrent sessions
- CPU for faster segment processing
- Network bandwidth for more streams

### Optimization Strategies

1. **Session Clustering**: Group sessions by video URL
2. **CDN Integration**: Serve segments from edge locations
3. **Caching Layer**: Redis for session state
4. **Queue System**: Process position updates asynchronously

## Monitoring & Observability

### Key Metrics

- Active sessions count
- Average buffer size
- Cleanup operations per minute
- Session creation rate
- API response times

### Logging

```javascript
[Session Created] ID: abc-123
[Session Created] Video: https://...
[Session abc-123] Cleaned up 5 expired segments
[Session abc-123] Active segments: 12
[Cleanup] Removed inactive session: xyz-789
```

## Technology Stack Justification

| Technology | Purpose | Why Chosen |
|------------|---------|------------|
| React | Frontend framework | Component-based, efficient updates |
| Vite | Build tool | Fast dev server, optimized builds |
| Tailwind CSS | Styling | Rapid development, consistent design |
| hls.js | Video streaming | Industry standard, cross-browser |
| Express | Backend framework | Lightweight, flexible, well-supported |
| Node.js | Runtime | JavaScript everywhere, good for I/O |

## Future Architecture Enhancements

### Phase 1: Production Ready
- Authentication system
- Database integration (PostgreSQL)
- Redis for session management
- Docker containerization

### Phase 2: Advanced Features
- Multi-quality streaming
- Thumbnail generation
- Analytics dashboard
- User playlists

### Phase 3: Scale
- Microservices architecture
- CDN integration
- Load balancing
- Global distribution

## Conclusion

This architecture demonstrates a modern approach to video streaming with efficient resource management. The rolling buffer mechanism ensures minimal storage usage while maintaining smooth playback experience.

The system is designed to be:
- **Efficient**: Only stores what's needed
- **Scalable**: Can handle multiple concurrent streams
- **Maintainable**: Clean separation of concerns
- **Extensible**: Easy to add new features

For questions or suggestions, refer to the main README.md.
