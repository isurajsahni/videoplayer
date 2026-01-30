import { Clock, Trash2, Database, Activity } from 'lucide-react';

const BufferInfo = ({ bufferStatus }) => {
  if (!bufferStatus) return null;

  const { currentTime, bufferWindow, activeSegments, bufferDuration } = bufferStatus;

  // Calculate buffer percentages for visualization
  const totalDuration = 600; // Assume 10-minute video for visualization
  const bufferStartPercent = (bufferWindow.start / totalDuration) * 100;
  const bufferEndPercent = (bufferWindow.end / totalDuration) * 100;
  const currentPercent = (currentTime / totalDuration) * 100;

  return (
    <div className="bg-dark-800 rounded-xl p-6 border border-dark-600 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-bold text-white">Rolling Buffer Status</h3>
        <div className="px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full text-green-400 text-sm font-medium">
          ● Active
        </div>
      </div>

      {/* Visual Timeline */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm text-gray-400">
          <span>Timeline Visualization</span>
          <span>Only ±60s buffered</span>
        </div>
        
        <div className="relative h-12 bg-dark-700 rounded-lg overflow-hidden">
          {/* Full timeline background */}
          <div className="absolute inset-0 bg-gradient-to-r from-dark-700 via-dark-600 to-dark-700"></div>
          
          {/* Buffer window (active region) */}
          <div
            className="absolute top-0 bottom-0 bg-gradient-to-r from-blue-500/30 via-blue-500/40 to-purple-500/30 border-l-2 border-r-2 border-blue-400"
            style={{
              left: `${bufferStartPercent}%`,
              width: `${bufferEndPercent - bufferStartPercent}%`,
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-semibold text-white bg-black/50 px-2 py-1 rounded">
                Buffered Region
              </span>
            </div>
          </div>

          {/* Current playback position */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-red-500 shadow-lg shadow-red-500/50"
            style={{ left: `${currentPercent}%` }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full"></div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-red-500 rounded-full"></div>
          </div>

          {/* Labels */}
          <div className="absolute -bottom-6 left-0 text-xs text-gray-500">0:00</div>
          <div className="absolute -bottom-6 right-0 text-xs text-gray-500">10:00</div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
        <StatCard
          icon={<Clock className="w-5 h-5" />}
          label="Current Time"
          value={formatTime(currentTime)}
          color="blue"
        />
        <StatCard
          icon={<Database className="w-5 h-5" />}
          label="Active Segments"
          value={activeSegments}
          color="purple"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          label="Buffer Duration"
          value={`${bufferDuration}s`}
          color="green"
        />
        <StatCard
          icon={<Trash2 className="w-5 h-5" />}
          label="Auto-Cleanup"
          value="Enabled"
          color="red"
        />
      </div>

      {/* Buffer Window Details */}
      <div className="bg-dark-700 rounded-lg p-4 space-y-3">
        <h4 className="text-sm font-semibold text-gray-300">Buffer Window Details</h4>
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-400 mb-1">Previous Buffer</div>
            <div className="font-mono text-blue-400">
              {formatTime(bufferWindow.start)} → {formatTime(currentTime)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {(currentTime - bufferWindow.start).toFixed(1)}s kept
            </div>
          </div>
          
          <div>
            <div className="text-gray-400 mb-1">Next Buffer</div>
            <div className="font-mono text-purple-400">
              {formatTime(currentTime)} → {formatTime(bufferWindow.end)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {(bufferWindow.end - currentTime).toFixed(1)}s pre-loaded
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-dark-600">
          <div className="flex items-start space-x-2 text-xs text-gray-400">
            <div className="w-1 h-1 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
            <p>
              Segments outside this window are <strong className="text-white">automatically deleted</strong> to minimize storage.
              No full video files are ever stored permanently.
            </p>
          </div>
        </div>
      </div>

      {/* Performance Info */}
      <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
        <div className="flex items-center space-x-4">
          <span>🔄 Auto-update: 5s interval</span>
          <span>🗑️ Garbage collection: Active</span>
        </div>
        <span>💾 Memory usage: Minimal</span>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, color }) => {
  const colorClasses = {
    blue: 'text-blue-400 bg-blue-500/10',
    purple: 'text-purple-400 bg-purple-500/10',
    green: 'text-green-400 bg-green-500/10',
    red: 'text-red-400 bg-red-500/10',
  };

  return (
    <div className="bg-dark-700 rounded-lg p-4 space-y-2">
      <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center`}>
        {icon}
      </div>
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-lg font-bold text-white">{value}</div>
    </div>
  );
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export default BufferInfo;
