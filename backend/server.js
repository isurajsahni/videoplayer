import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// ==============================================================
// SESSION MANAGER
// ==============================================================
// In-memory session storage
// Each session represents a user's playback state
const sessions = new Map();

// Session cleanup interval (remove inactive sessions)
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes

class PlaybackSession {
  constructor(videoUrl) {
    this.id = uuidv4();
    this.videoUrl = videoUrl;
    this.currentTime = 0;
    this.bufferWindow = { start: 0, end: 120 }; // ±60 seconds
    this.segments = new Map(); // Simulated segment cache
    this.createdAt = Date.now();
    this.lastAccessedAt = Date.now();
    this.isActive = true;
  }

  /**
   * Update playback position and recalculate buffer window
   * This is the core of the rolling buffer mechanism
   */
  updatePlaybackTime(currentTime) {
    this.currentTime = currentTime;
    this.lastAccessedAt = Date.now();

    // Calculate rolling buffer window: ±60 seconds
    const bufferSize = 60; // seconds
    this.bufferWindow = {
      start: Math.max(0, currentTime - bufferSize),
      end: currentTime + bufferSize
    };

    // Simulate segment cleanup (garbage collection)
    this.cleanupExpiredSegments();

    return this.bufferWindow;
  }

  /**
   * Simulate segment storage
   * In a real system, this would manage actual video chunks
   */
  addSegment(segmentId, timestamp) {
    this.segments.set(segmentId, {
      id: segmentId,
      timestamp,
      addedAt: Date.now()
    });
  }

  /**
   * Garbage Collection: Remove segments outside buffer window
   * This ensures we never store more than ±60 seconds of video
   */
  cleanupExpiredSegments() {
    const { start, end } = this.bufferWindow;
    let deletedCount = 0;

    for (const [segmentId, segment] of this.segments.entries()) {
      // If segment is outside the buffer window, delete it
      if (segment.timestamp < start || segment.timestamp > end) {
        this.segments.delete(segmentId);
        deletedCount++;
      }
    }

    console.log(`[Session ${this.id}] Cleaned up ${deletedCount} expired segments`);
    console.log(`[Session ${this.id}] Active segments: ${this.segments.size}`);
    
    return deletedCount;
  }

  /**
   * Get current buffer status
   */
  getBufferStatus() {
    return {
      currentTime: this.currentTime,
      bufferWindow: this.bufferWindow,
      activeSegments: this.segments.size,
      bufferDuration: this.bufferWindow.end - this.bufferWindow.start
    };
  }
}

// ==============================================================
// SESSION CLEANUP SERVICE
// ==============================================================
function cleanupInactiveSessions() {
  const now = Date.now();
  let cleanedCount = 0;

  for (const [sessionId, session] of sessions.entries()) {
    const inactiveTime = now - session.lastAccessedAt;
    
    if (inactiveTime > SESSION_TIMEOUT) {
      sessions.delete(sessionId);
      cleanedCount++;
      console.log(`[Cleanup] Removed inactive session: ${sessionId}`);
    }
  }

  if (cleanedCount > 0) {
    console.log(`[Cleanup] Total sessions removed: ${cleanedCount}`);
  }
  console.log(`[Cleanup] Active sessions: ${sessions.size}`);
}

// Start cleanup service
setInterval(cleanupInactiveSessions, CLEANUP_INTERVAL);

// ==============================================================
// UTILITY FUNCTIONS
// ==============================================================

/**
 * Validate video URL format
 * Accepts: .mp4, .m3u8, and common video hosting platforms
 */
function validateVideoUrl(url) {
  if (!url || typeof url !== 'string') {
    return { valid: false, error: 'URL is required' };
  }

  try {
    const urlObj = new URL(url);
    
    // Check for supported formats
    const supportedExtensions = ['.mp4', '.m3u8', '.mpd'];
    const hasValidExtension = supportedExtensions.some(ext => 
      urlObj.pathname.toLowerCase().includes(ext)
    );

    // Check for known video platforms (for demo purposes)
    const supportedDomains = ['vimeo.com', 'cloudflare', 'jwplayer', 'wistia'];
    const hasValidDomain = supportedDomains.some(domain => 
      urlObj.hostname.toLowerCase().includes(domain)
    );

    if (hasValidExtension || hasValidDomain) {
      return { valid: true };
    }

    return { 
      valid: false, 
      error: 'URL must be a valid video stream (.mp4, .m3u8, or supported platform)' 
    };
  } catch (error) {
    return { valid: false, error: 'Invalid URL format' };
  }
}

/**
 * Detect streaming protocol from URL
 */
function detectStreamingProtocol(url) {
  if (url.includes('.m3u8')) return 'HLS';
  if (url.includes('.mpd')) return 'DASH';
  if (url.includes('.mp4')) return 'MP4';
  return 'UNKNOWN';
}

// ==============================================================
// API ENDPOINTS
// ==============================================================

/**
 * POST /api/play
 * Initialize a new playback session
 */
app.post('/api/play', (req, res) => {
  const { videoUrl } = req.body;

  // Validate URL
  const validation = validateVideoUrl(videoUrl);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: validation.error
    });
  }

  // Create new session
  const session = new PlaybackSession(videoUrl);
  sessions.set(session.id, session);

  // Simulate initial segment loading (0-120 seconds)
  for (let i = 0; i < 12; i++) {
    const segmentTime = i * 10; // 10-second segments
    session.addSegment(`seg_${i}`, segmentTime);
  }

  console.log(`[Session Created] ID: ${session.id}`);
  console.log(`[Session Created] Video: ${videoUrl}`);
  console.log(`[Session Created] Protocol: ${detectStreamingProtocol(videoUrl)}`);

  res.json({
    success: true,
    sessionId: session.id,
    videoUrl: session.videoUrl,
    protocol: detectStreamingProtocol(videoUrl),
    bufferStatus: session.getBufferStatus(),
    message: 'Playback session created successfully'
  });
});

/**
 * POST /api/update-position
 * Update playback position and trigger buffer management
 */
app.post('/api/update-position', (req, res) => {
  const { sessionId, currentTime } = req.body;

  // Validate session
  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({
      success: false,
      error: 'Session not found or expired'
    });
  }

  // Update playback position
  session.updatePlaybackTime(currentTime);

  // Simulate segment prefetching for upcoming content
  const upcomingSegments = Math.floor((session.bufferWindow.end - currentTime) / 10);
  const currentSegmentIndex = Math.floor(currentTime / 10);
  
  for (let i = 0; i < upcomingSegments; i++) {
    const segmentTime = (currentSegmentIndex + i) * 10;
    const segmentId = `seg_${currentSegmentIndex + i}`;
    
    if (segmentTime <= session.bufferWindow.end) {
      session.addSegment(segmentId, segmentTime);
    }
  }

  res.json({
    success: true,
    bufferStatus: session.getBufferStatus(),
    message: 'Playback position updated'
  });
});

/**
 * GET /api/session/:sessionId
 * Get current session status
 */
app.get('/api/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({
      success: false,
      error: 'Session not found'
    });
  }

  res.json({
    success: true,
    session: {
      id: session.id,
      videoUrl: session.videoUrl,
      bufferStatus: session.getBufferStatus(),
      createdAt: session.createdAt,
      lastAccessedAt: session.lastAccessedAt
    }
  });
});

/**
 * DELETE /api/session/:sessionId
 * End a playback session
 */
app.delete('/api/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({
      success: false,
      error: 'Session not found'
    });
  }

  // Clean up all segments
  session.segments.clear();
  sessions.delete(sessionId);

  console.log(`[Session Ended] ID: ${sessionId}`);

  res.json({
    success: true,
    message: 'Session ended and all data cleared'
  });
});

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    activeSessions: sessions.size,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/stats
 * System statistics
 */
app.get('/api/stats', (req, res) => {
  const sessionStats = Array.from(sessions.values()).map(s => ({
    id: s.id,
    activeSegments: s.segments.size,
    bufferWindow: s.bufferWindow,
    currentTime: s.currentTime
  }));

  res.json({
    success: true,
    stats: {
      totalActiveSessions: sessions.size,
      sessions: sessionStats
    }
  });
});

// ==============================================================
// SERVER INITIALIZATION
// ==============================================================

app.listen(PORT, () => {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   🎬 Video Streaming Platform - Backend Server            ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`\n✓ Server running on http://localhost:${PORT}`);
  console.log('✓ Rolling buffer system active (±60 seconds)');
  console.log('✓ Session cleanup service started');
  console.log('\n📋 Available endpoints:');
  console.log('   POST   /api/play');
  console.log('   POST   /api/update-position');
  console.log('   GET    /api/session/:sessionId');
  console.log('   DELETE /api/session/:sessionId');
  console.log('   GET    /api/health');
  console.log('   GET    /api/stats');
  console.log('\n⚡ Ready to accept requests!\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n🛑 SIGTERM received, cleaning up...');
  sessions.clear();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n🛑 SIGINT received, cleaning up...');
  sessions.clear();
  process.exit(0);
});
