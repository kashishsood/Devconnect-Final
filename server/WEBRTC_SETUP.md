# WebRTC Video Calling Setup Guide

## Overview
This guide explains how to set up and use the WebRTC video calling feature with Socket.io signaling.

## Architecture

### Components
- **Socket.io Server**: Handles signaling between peers (offer/answer/ICE candidates)
- **WebRTC Peer Connections**: Direct peer-to-peer video/audio streams
- **Room Management**: Tracks participants in each video call room
- **Frontend Component**: React component for video UI and stream management

### Flow
1. User joins a room via Socket.io
2. Server notifies existing participants about new user
3. New user creates WebRTC offers to existing participants
4. Peers exchange SDP offers/answers and ICE candidates
5. Direct P2P connection established for video/audio
6. Users can toggle mic/video and end calls

## Setup Instructions

### 1. Backend Setup

#### Install Dependencies
\`\`\`bash
cd server
npm install socket.io
\`\`\`

#### Environment Variables
Add to `.env`:
\`\`\`
FRONTEND_URL=http://localhost:3000
\`\`\`

#### Start Server
\`\`\`bash
npm run dev
\`\`\`

The server will start with Socket.io enabled on port 5000.

### 2. Frontend Setup

#### Install Socket.io Client
\`\`\`bash
npm install socket.io-client
\`\`\`

#### Environment Variables
Add to `.env.local`:
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:5000
\`\`\`

#### Import Video Call Component
\`\`\`tsx
import { VideoCall } from '@/components/video-call'

export default function CallPage() {
  return <VideoCall roomId="room-123" />
}
\`\`\`

## Features

### ✅ Implemented
- [x] Real-time video/audio streaming
- [x] Multiple participant support
- [x] Microphone toggle
- [x] Camera toggle
- [x] Proper permission handling
- [x] ICE candidate exchange
- [x] Connection state monitoring
- [x] Graceful disconnection
- [x] Error messages for permission issues
- [x] STUN server configuration

### 🔄 Troubleshooting

#### Blank Camera Screen
**Causes & Solutions:**
1. **Permission Denied**
   - Check browser permissions for camera/microphone
   - Allow access when prompted
   - Check browser settings: Settings → Privacy → Camera/Microphone

2. **Device Already in Use**
   - Close other applications using camera
   - Restart browser
   - Check if another tab has camera access

3. **Unsupported Constraints**
   - Browser doesn't support requested video resolution
   - Component automatically handles this with fallback

4. **getUserMedia Not Supported**
   - Use HTTPS (required for getUserMedia)
   - Use modern browser (Chrome, Firefox, Safari, Edge)

#### No Audio/Video from Remote User
1. Check remote user's mic/video toggle buttons
2. Verify ICE candidates are being exchanged
3. Check browser console for WebRTC errors
4. Ensure STUN servers are accessible

#### Connection Fails
1. Verify Socket.io connection: Check browser console
2. Check CORS settings in server
3. Ensure frontend URL matches FRONTEND_URL in .env
4. Check firewall/network restrictions

#### Latency Issues
1. Use TURN servers for better connectivity (optional)
2. Check network bandwidth
3. Reduce video resolution in constraints
4. Close other bandwidth-heavy applications

## Advanced Configuration

### Custom STUN/TURN Servers
Modify `server/socket/videoCall.js`:
\`\`\`javascript
const iceServers = [
  { urls: ["stun:your-stun-server.com:3478"] },
  {
    urls: ["turn:your-turn-server.com:3478"],
    username: "user",
    credential: "pass"
  }
]
\`\`\`

### Video Constraints
Modify `components/video-call.tsx`:
\`\`\`javascript
const constraints = {
  video: {
    width: { ideal: 1920 },
    height: { ideal: 1080 },
    facingMode: "user"
  },
  audio: true
}
\`\`\`

## Testing

### Local Testing
1. Open two browser windows/tabs
2. Navigate to the same room URL
3. Click "Join Call" on both
4. Verify video streams appear
5. Test mic/video toggles
6. Test end call

### Remote Testing
1. Deploy backend to production
2. Update FRONTEND_URL in .env
3. Deploy frontend
4. Test from different networks

## Performance Tips

1. **Limit Participants**: 4-6 participants per room for optimal performance
2. **Bandwidth**: Ensure 2.5+ Mbps upload/download per participant
3. **Hardware**: Use devices with dedicated GPU for better performance
4. **Network**: Use wired connection for stability

## Security Considerations

1. **HTTPS Required**: WebRTC requires secure context
2. **Room IDs**: Use unpredictable room IDs
3. **Authentication**: Verify user before allowing room access
4. **Encryption**: WebRTC streams are encrypted by default
5. **CORS**: Restrict FRONTEND_URL to trusted domains

## Browser Support

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Best support |
| Firefox | ✅ Full | Good support |
| Safari | ✅ Full | iOS 11+ |
| Edge | ✅ Full | Chromium-based |
| IE 11 | ❌ None | Not supported |

## API Reference

### Socket Events

#### Client → Server
- `join-room`: Join a video call room
- `send-offer`: Send WebRTC offer
- `send-answer`: Send WebRTC answer
- `send-ice-candidate`: Send ICE candidate
- `leave-room`: Leave video call
- `end-call`: End call for all participants

#### Server → Client
- `room-participants`: List of room participants
- `user-joined`: New user joined room
- `receive-offer`: Received WebRTC offer
- `receive-answer`: Received WebRTC answer
- `receive-ice-candidate`: Received ICE candidate
- `user-left`: User left room
- `call-ended`: Call ended

## Support

For issues or questions:
1. Check browser console for errors
2. Review troubleshooting section
3. Check Socket.io connection status
4. Verify environment variables
5. Test with different browser/device
