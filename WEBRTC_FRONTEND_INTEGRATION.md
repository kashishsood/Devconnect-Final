# WebRTC Frontend Integration Guide

## Quick Start

### 1. Add Video Call Page
Create `app/call/[roomId]/page.tsx`:
\`\`\`tsx
'use client'

import { VideoCall } from '@/components/video-call'

export default function CallPage({ params }: { params: { roomId: string } }) {
  return <VideoCall roomId={params.roomId} />
}
\`\`\`

### 2. Add Call Link to Profile
In `components/profile.tsx`:
\`\`\`tsx
<Button onClick={() => router.push(`/call/${generateRoomId()}`)}>
  Start Video Call
</Button>
\`\`\`

### 3. Environment Setup
Add to `.env.local`:
\`\`\`
NEXT_PUBLIC_API_URL=http://localhost:5000
\`\`\`

## Component Props

\`\`\`tsx
interface VideoCallProps {
  roomId: string  // Unique room identifier
}
\`\`\`

## Features

### Video Controls
- **Join Call**: Start video stream
- **Mic Toggle**: Enable/disable microphone
- **Camera Toggle**: Enable/disable camera
- **End Call**: Disconnect from call

### Error Handling
- Permission denied messages
- Device not found errors
- Device already in use errors
- Connection failures

### Responsive Design
- Mobile: Single video view
- Tablet: 2-column grid
- Desktop: Flexible grid layout

## Customization

### Change Video Resolution
Edit `components/video-call.tsx`:
\`\`\`tsx
const constraints = {
  video: {
    width: { ideal: 1280 },  // Change this
    height: { ideal: 720 },  // Change this
  }
}
\`\`\`

### Customize UI
- Modify button styles in `components/video-call.tsx`
- Change colors in Tailwind classes
- Add custom overlays or effects

### Add Recording
\`\`\`tsx
const mediaRecorder = new MediaRecorder(localStream)
mediaRecorder.start()
\`\`\`

## Testing Checklist

- [ ] Camera permission prompt appears
- [ ] Microphone permission prompt appears
- [ ] Local video displays after permission
- [ ] Remote video appears when second user joins
- [ ] Mic toggle works
- [ ] Camera toggle works
- [ ] End call disconnects properly
- [ ] Error messages display correctly
- [ ] Works on mobile browsers
- [ ] Works on desktop browsers

## Common Issues

### "Camera/microphone permission denied"
- Check browser settings
- Clear site data and retry
- Try incognito mode

### "No camera or microphone found"
- Check device has camera/mic
- Try different device
- Restart browser

### "Camera already in use"
- Close other apps using camera
- Close other browser tabs
- Restart browser

### Blank video screen
- Check permissions
- Check device availability
- Check browser console for errors
- Try different browser

## Performance Optimization

### Reduce Bandwidth
\`\`\`tsx
const constraints = {
  video: {
    width: { ideal: 640 },
    height: { ideal: 480 },
  }
}
\`\`\`

### Limit Frame Rate
\`\`\`tsx
const constraints = {
  video: {
    frameRate: { ideal: 24 }
  }
}
\`\`\`

### Audio Only Mode
\`\`\`tsx
const constraints = {
  audio: true,
  video: false
}
