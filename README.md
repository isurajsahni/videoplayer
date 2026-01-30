# 🎬 StreamFlow - Video Streaming Platform with Rolling Buffer

A modern, responsive web application that streams videos using an intelligent **rolling buffer mechanism**. Only ±60 seconds of video segments are stored at any time, with automatic garbage collection for expired segments.

## 🌟 Key Features

- **Rolling Buffer Technology**: Stores only previous 60s and next 60s of video
- **Automatic Cleanup**: Garbage collector removes expired segments
- **HLS/DASH Support**: Adaptive streaming with hls.js
- **Zero Permanent Storage**: No full video files ever stored
- **Modern UI**: Dark theme with SaaS-style design
- **Real-time Monitoring**: Live buffer status visualization

## 🏗️ Architecture

### System Components

1. **Frontend (React + Vite)**
   - Video URL input interface
   - Custom HLS-compatible video player
   - Real-time buffer status display
   - Responsive modern UI

2. **Backend (Node.js + Express)**
   - Session management
   - Rolling buffer controller
   - Segment flow management
   - Garbage collection service

3. **Buffer System**
   - Tracks current playback position
   - Maintains ±60 second window
   - Auto-deletes expired segments
   - In-memory segment cache

## 📁 Project Structure

```
streaming-platform/
├── backend/
│   ├── package.json
│   └── server.js          # Express API server
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Hero.jsx           # Landing page
│   │   │   ├── VideoPlayer.jsx    # HLS video player
│   │   │   └── BufferInfo.jsx     # Buffer visualization
│   │   ├── App.jsx                # Main app component
│   │   ├── main.jsx               # React entry point
│   │   └── index.css              # Tailwind styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone or navigate to the project directory**

```bash
cd streaming-platform
```

2. **Install Backend Dependencies**

```bash
cd backend
npm install
```

3. **Install Frontend Dependencies**

```bash
cd ../frontend
npm install
```

### Running the Application

You'll need to run both backend and frontend servers.

#### Terminal 1 - Backend Server

```bash
cd backend
npm start
```

The backend API will start on `http://localhost:3001`

#### Terminal 2 - Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000` and open automatically in your browser.

## 🎮 Usage

1. **Paste a Video URL**
   - Enter a valid video URL (.m3u8 HLS or .mp4)
   - Click the "Play" button

2. **Watch the Video**
   - Video will start playing with adaptive streaming
   - Use playback controls (play/pause, seek, volume)

3. **Monitor Buffer Status**
   - View real-time buffer window visualization
   - See active segments count
   - Track current playback position

4. **End Session**
   - Click "End Session" to clean up all buffered data
   - All segments are automatically deleted

## 🧪 Demo URLs

Try these sample videos:

- **Big Buck Bunny (HLS)**: 
  ```
  https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8
  ```

- **Sintel (MP4)**: 
  ```
  https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4
  ```

- **Tears of Steel (HLS)**: 
  ```
  https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8
  ```

## 📡 API Endpoints

### Backend API (Port 3001)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/play` | Initialize playback session |
| POST | `/api/update-position` | Update playback position |
| GET | `/api/session/:sessionId` | Get session status |
| DELETE | `/api/session/:sessionId` | End session and cleanup |
| GET | `/api/health` | Health check |
| GET | `/api/stats` | System statistics |

### Example API Request

```javascript
// Initialize playback
const response = await fetch('http://localhost:3001/api/play', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    videoUrl: 'https://example.com/video.m3u8'
  })
});

const data = await response.json();
console.log(data.sessionId); // Session ID
console.log(data.bufferStatus); // Buffer information
```

## 🛠️ Tech Stack

### Frontend
- **React 18**: UI framework
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling framework
- **hls.js**: HLS video streaming library
- **Lucide React**: Icon library

### Backend
- **Node.js**: Runtime environment
- **Express**: Web framework
- **CORS**: Cross-origin resource sharing
- **UUID**: Session ID generation

## 🔧 Configuration

### Backend Configuration

Edit `backend/server.js`:

```javascript
const PORT = 3001; // API server port
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes
const CLEANUP_INTERVAL = 5 * 60 * 1000; // 5 minutes
```

### Frontend Configuration

Edit `frontend/src/App.jsx`:

```javascript
const API_BASE = 'http://localhost:3001/api';
```

### HLS.js Buffer Settings

Edit `frontend/src/components/VideoPlayer.jsx`:

```javascript
const hls = new Hls({
  backBufferLength: 60,  // Previous 60 seconds
  maxBufferLength: 60,   // Next 60 seconds
  maxMaxBufferLength: 120,
});
```

## 🎨 Design Features

- **Dark Theme**: Premium SaaS-style interface
- **Responsive Design**: Works on all screen sizes
- **Smooth Animations**: Polished user experience
- **Real-time Updates**: Live buffer status visualization
- **Accessibility**: Keyboard navigation support

## 🔐 Security & Privacy

- No authentication required for demo purposes
- No permanent video storage
- All buffered data is temporary
- Automatic session cleanup after inactivity
- CORS enabled for cross-origin requests

## 📊 System Behavior

### Rolling Buffer Mechanism

```
Timeline: [============================]
          ^         ^         ^
          |         |         |
       Start    Current     End
      (-60s)    (0s)      (+60s)

- Previous 60 seconds: Kept for rewind
- Next 60 seconds: Pre-fetched for smooth playback
- Outside window: Automatically deleted
```

### Garbage Collection

- Runs every time playback position updates
- Deletes segments outside ±60s window
- Logs cleanup activity to console
- Ensures minimal memory usage

## 🐛 Troubleshooting

### Video won't play
- Ensure the URL is a valid .m3u8 or .mp4 file
- Check browser console for errors
- Verify backend server is running
- Try a different demo URL

### Backend not responding
- Check if port 3001 is available
- Verify Node.js version (18+)
- Check for CORS issues in browser console

### Build errors
- Delete `node_modules` and reinstall dependencies
- Clear npm cache: `npm cache clean --force`
- Ensure all dependencies are installed

## 📝 Development

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend (no build needed, uses Node.js directly)
cd backend
npm start
```

### Code Style

- ES6+ JavaScript syntax
- React functional components with hooks
- Async/await for asynchronous operations
- Comprehensive comments and documentation

## 🎯 Future Enhancements

- [ ] User authentication
- [ ] Multiple video quality options
- [ ] Playlist support
- [ ] Video thumbnails and previews
- [ ] Analytics and usage tracking
- [ ] CDN integration
- [ ] P2P streaming support
- [ ] Mobile app version

## ⚖️ Legal Notice

This platform is designed for **educational and demonstration purposes only**. It demonstrates:
- Video streaming architecture
- Rolling buffer implementation
- Session management
- HLS/DASH playback technology

**Important**: 
- Use only videos you have rights to stream
- Respect copyright and licensing terms
- This system does NOT bypass DRM or platform restrictions
- External video sources are treated as black boxes

## 🤝 Contributing

This is a demonstration project. Feel free to:
- Fork the repository
- Improve the code
- Add new features
- Submit pull requests

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- **hls.js**: For excellent HLS streaming support
- **React**: For the powerful UI framework
- **Tailwind CSS**: For rapid UI development
- **Vite**: For fast build tooling

---

**Built with ❤️ for smart, efficient video streaming**

For questions or issues, please refer to the troubleshooting section or check the browser/server console logs.
#   o n l i n e v i d e o  
 #   v i d e o p l a y e r  
 #   v i d e o p l a y e r  
 #   v i d e o p l a y e r  
 