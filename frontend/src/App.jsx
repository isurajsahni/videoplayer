import { useState } from 'react';
import Hero from './components/Hero';
import VideoPlayer from './components/VideoPlayer';
import BufferInfo from './components/BufferInfo';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [session, setSession] = useState(null);
  const [bufferStatus, setBufferStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Initialize playback session
   * Calls backend API to create session and validate URL
   */
  const handlePlay = async () => {
    if (!videoUrl.trim()) {
      setError('Please enter a video URL');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/play`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ videoUrl: videoUrl.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to initialize playback');
      }

      setSession(data);
      setBufferStatus(data.bufferStatus);
      setError(null);
    } catch (err) {
      setError(err.message);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Update playback position
   * Triggers rolling buffer update on backend
   */
  const handleTimeUpdate = async (currentTime) => {
    if (!session) return;

    try {
      const response = await fetch(`${API_BASE}/update-position`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: session.sessionId,
          currentTime,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setBufferStatus(data.bufferStatus);
      }
    } catch (err) {
      console.error('Failed to update position:', err);
    }
  };

  /**
   * End playback session
   * Cleans up all buffered data
   */
  const handleEndSession = async () => {
    if (!session) return;

    try {
      await fetch(`${API_BASE}/session/${session.sessionId}`, {
        method: 'DELETE',
      });
    } catch (err) {
      console.error('Failed to end session:', err);
    } finally {
      setSession(null);
      setBufferStatus(null);
      setVideoUrl('');
    }
  };

  return (
    <div className="min-h-screen bg-dark-900">
      {/* Header */}
      <header className="border-b border-dark-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">SF</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                StreamFlow
              </h1>
            </div>
            {session && (
              <button
                onClick={handleEndSession}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors text-sm font-medium"
              >
                End Session
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!session ? (
          <Hero
            videoUrl={videoUrl}
            setVideoUrl={setVideoUrl}
            onPlay={handlePlay}
            loading={loading}
            error={error}
          />
        ) : (
          <div className="space-y-6">
            {/* Video Player */}
            <VideoPlayer
              videoUrl={session.videoUrl}
              onTimeUpdate={handleTimeUpdate}
            />

            {/* Buffer Information */}
            {bufferStatus && <BufferInfo bufferStatus={bufferStatus} />}

            {/* Session Info */}
            <div className="bg-dark-800 rounded-lg p-6 border border-dark-600">
              <h3 className="text-lg font-semibold mb-4">Session Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Session ID:</span>
                  <p className="text-white font-mono text-xs mt-1">
                    {session.sessionId}
                  </p>
                </div>
                <div>
                  <span className="text-gray-400">Protocol:</span>
                  <p className="text-white mt-1">{session.protocol}</p>
                </div>
                <div className="md:col-span-2">
                  <span className="text-gray-400">Video URL:</span>
                  <p className="text-white text-xs mt-1 break-all">
                    {session.videoUrl}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-600 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-400 text-sm">
            <p className="mb-2">
              🎬 StreamFlow - Smart Video Streaming with Rolling Buffer
            </p>
            <p className="text-xs">
              No permanent storage • Only ±60 seconds buffered • Automatic cleanup
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
