import { Play, Zap, Shield, Clock } from 'lucide-react';

const Hero = ({ videoUrl, setVideoUrl, onPlay, loading, error }) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onPlay();
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6 pt-12">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm">
          <Zap className="w-4 h-4" />
          <span>Rolling Buffer Technology</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold leading-tight">
          Stream Smarter,
          <br />
          <span className="bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            Not Heavier
          </span>
        </h1>
        
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Paste a video link and play instantly. Our intelligent buffer keeps only what you need
          — <strong className="text-white">±60 seconds</strong> at any time.
        </p>
      </div>

      {/* URL Input Form */}
      <div className="max-w-3xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Paste your video URL here (HLS .m3u8 or MP4)..."
              className="w-full px-6 py-4 bg-dark-800 border border-dark-600 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !videoUrl.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="spinner w-5 h-5 border-2"></div>
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>Play</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              ⚠️ {error}
            </div>
          )}

          <p className="text-center text-sm text-gray-500">
            Try with any <span className="text-blue-400">.m3u8</span> or <span className="text-blue-400">.mp4</span> video URL
          </p>
        </form>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto pt-8">
        <FeatureCard
          icon={<Clock className="w-6 h-6" />}
          title="Rolling Buffer"
          description="Only stores ±60 seconds of video. Older segments are automatically discarded."
          color="blue"
        />
        <FeatureCard
          icon={<Shield className="w-6 h-6" />}
          title="Zero Storage"
          description="No permanent video files. Everything is streamed and cached temporarily."
          color="purple"
        />
        <FeatureCard
          icon={<Zap className="w-6 h-6" />}
          title="Instant Playback"
          description="Start watching immediately with HLS/DASH adaptive streaming technology."
          color="pink"
        />
      </div>

      {/* Demo URLs */}
      <div className="max-w-3xl mx-auto bg-dark-800 border border-dark-600 rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">📺 Try with demo URLs:</h3>
        <div className="space-y-2 text-sm">
          <DemoUrl
            label="Big Buck Bunny (HLS)"
            url="https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
            onClick={setVideoUrl}
          />
          <DemoUrl
            label="Sintel (MP4)"
            url="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4"
            onClick={setVideoUrl}
          />
          <DemoUrl
            label="Tears of Steel (HLS)"
            url="https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8"
            onClick={setVideoUrl}
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, color }) => {
  const colorClasses = {
    blue: 'from-blue-500/10 to-blue-600/5 border-blue-500/20 text-blue-400',
    purple: 'from-purple-500/10 to-purple-600/5 border-purple-500/20 text-purple-400',
    pink: 'from-pink-500/10 to-pink-600/5 border-pink-500/20 text-pink-400',
  };

  return (
    <div className={`bg-gradient-to-br ${colorClasses[color]} border rounded-xl p-6 space-y-3`}>
      <div className="w-12 h-12 rounded-lg bg-dark-700 flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
  );
};

const DemoUrl = ({ label, url, onClick }) => {
  return (
    <button
      onClick={() => onClick(url)}
      className="w-full text-left px-4 py-3 bg-dark-700 hover:bg-dark-600 rounded-lg transition-colors group"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-white font-medium">{label}</div>
          <div className="text-xs text-gray-500 font-mono truncate mt-1">{url}</div>
        </div>
        <Play className="w-4 h-4 text-gray-400 group-hover:text-blue-400 transition-colors" />
      </div>
    </button>
  );
};

export default Hero;
