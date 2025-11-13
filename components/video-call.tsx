"use client"

import { useEffect, useRef, useState } from "react"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PhoneOff, Mic, MicOff, Video, VideoOff } from "lucide-react"
import io from "socket.io-client"

interface RemoteStream {
  userId: string
  userName: string
  stream: MediaStream
}

export function VideoCall({ roomId }: { roomId: string }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState<any>(null)
  const [localStream, setLocalStream] = useState<MediaStream | null>(null)
  const [remoteStreams, setRemoteStreams] = useState<RemoteStream[]>([])
  const [isMicOn, setIsMicOn] = useState(true)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isCallActive, setIsCallActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const localVideoRef = useRef<HTMLVideoElement>(null)
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map())
  const dataChannelsRef = useRef<Map<string, RTCDataChannel>>(new Map())

  // Initialize Socket.io connection
  useEffect(() => {
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000", {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    })

    newSocket.on("connect", () => {
      console.log("[Socket.io] Connected:", newSocket.id)
      setSocket(newSocket)
    })

    newSocket.on("connect_error", (error) => {
      console.error("[Socket.io] Connection error:", error)
      setError("Failed to connect to server")
    })

    return () => {
      newSocket.disconnect()
    }
  }, [])

  // Get user media (camera and microphone)
  const startLocalStream = async () => {
    try {
      setLoading(true)
      setError(null)

      const constraints = {
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)

      setLocalStream(stream)

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }

      console.log("[getUserMedia] Stream obtained successfully")
    } catch (err: any) {
      console.error("[getUserMedia] Error:", err)

      // Handle specific permission errors
      if (err.name === "NotAllowedError") {
        setError("Camera/microphone permission denied. Please allow access in browser settings.")
      } else if (err.name === "NotFoundError") {
        setError("No camera or microphone found on this device.")
      } else if (err.name === "NotReadableError") {
        setError("Camera/microphone is already in use by another application.")
      } else if (err.name === "OverconstrainedError") {
        setError("Your device does not support the required video constraints.")
      } else {
        setError(`Failed to access camera/microphone: ${err.message}`)
      }
    } finally {
      setLoading(false)
    }
  }

  // Join video call room
  const joinCall = async () => {
    if (!socket || !user) {
      setError("Socket or user not initialized")
      return
    }

    await startLocalStream()

    socket.emit("join-room", {
      roomId,
      userId: user.id,
      userName: user.name,
    })

    setIsCallActive(true)
  }

  // Create peer connection
  const createPeerConnection = (remoteSocketId: string, userName: string) => {
    const peerConnection = new RTCPeerConnection({
      iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }],
    })

    // Add local stream tracks
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream)
      })
    }

    // Handle remote stream
    peerConnection.ontrack = (event) => {
      console.log("[WebRTC] Received remote track:", event.track.kind)

      setRemoteStreams((prev) => {
        const existing = prev.find((s) => s.userId === remoteSocketId)
        if (existing) {
          existing.stream.addTrack(event.track)
          return [...prev]
        }
        return [
          ...prev,
          {
            userId: remoteSocketId,
            userName,
            stream: event.streams[0],
          },
        ]
      })
    }

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("send-ice-candidate", {
          to: remoteSocketId,
          candidate: event.candidate,
          from: socket.id,
        })
      }
    }

    peerConnection.onconnectionstatechange = () => {
      console.log("[WebRTC] Connection state:", peerConnection.connectionState)

      if (peerConnection.connectionState === "failed" || peerConnection.connectionState === "disconnected") {
        peerConnection.close()
        peerConnectionsRef.current.delete(remoteSocketId)
        setRemoteStreams((prev) => prev.filter((s) => s.userId !== remoteSocketId))
      }
    }

    peerConnectionsRef.current.set(remoteSocketId, peerConnection)
    return peerConnection
  }

  // Handle room participants
  useEffect(() => {
    if (!socket) return

    socket.on("room-participants", async (data) => {
      console.log("[Socket.io] Received room participants:", data.participants)

      for (const participant of data.participants) {
        if (participant.socketId !== socket.id) {
          const peerConnection = createPeerConnection(participant.socketId, participant.userName)

          try {
            const offer = await peerConnection.createOffer()
            await peerConnection.setLocalDescription(offer)

            socket.emit("send-offer", {
              to: participant.socketId,
              offer,
              from: socket.id,
              fromName: user?.name,
            })
          } catch (err) {
            console.error("[WebRTC] Error creating offer:", err)
          }
        }
      }
    })

    socket.on("user-joined", (data) => {
      console.log("[Socket.io] User joined:", data.userName)
    })

    socket.on("receive-offer", async (data) => {
      console.log("[WebRTC] Received offer from:", data.fromName)

      let peerConnection = peerConnectionsRef.current.get(data.from)
      if (!peerConnection) {
        peerConnection = createPeerConnection(data.from, data.fromName)
      }

      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer))

        const answer = await peerConnection.createAnswer()
        await peerConnection.setLocalDescription(answer)

        socket.emit("send-answer", {
          to: data.from,
          answer,
          from: socket.id,
          fromName: user?.name,
        })
      } catch (err) {
        console.error("[WebRTC] Error handling offer:", err)
      }
    })

    socket.on("receive-answer", async (data) => {
      console.log("[WebRTC] Received answer from:", data.fromName)

      const peerConnection = peerConnectionsRef.current.get(data.from)
      if (peerConnection) {
        try {
          await peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer))
        } catch (err) {
          console.error("[WebRTC] Error setting remote description:", err)
        }
      }
    })

    socket.on("receive-ice-candidate", async (data) => {
      const peerConnection = peerConnectionsRef.current.get(data.from)
      if (peerConnection && data.candidate) {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate))
        } catch (err) {
          console.error("[WebRTC] Error adding ICE candidate:", err)
        }
      }
    })

    socket.on("user-left", (data) => {
      console.log("[Socket.io] User left:", data.userName)

      const peerConnection = peerConnectionsRef.current.get(data.userId)
      if (peerConnection) {
        peerConnection.close()
        peerConnectionsRef.current.delete(data.userId)
      }

      setRemoteStreams((prev) => prev.filter((s) => s.userId !== data.userId))
    })

    socket.on("call-ended", () => {
      endCall()
    })

    return () => {
      socket.off("room-participants")
      socket.off("user-joined")
      socket.off("receive-offer")
      socket.off("receive-answer")
      socket.off("receive-ice-candidate")
      socket.off("user-left")
      socket.off("call-ended")
    }
  }, [socket, user])

  // Toggle microphone
  const toggleMic = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach((track) => {
        track.enabled = !track.enabled
      })
      setIsMicOn(!isMicOn)
    }
  }

  // Toggle video
  const toggleVideo = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = !track.enabled
      })
      setIsVideoOn(!isVideoOn)
    }
  }

  // End call
  const endCall = () => {
    if (socket) {
      socket.emit("leave-room", {
        roomId,
        userId: user?.id,
        userName: user?.name,
      })
    }

    // Close all peer connections
    peerConnectionsRef.current.forEach((pc) => pc.close())
    peerConnectionsRef.current.clear()

    // Stop local stream
    if (localStream) {
      localStream.getTracks().forEach((track) => track.stop())
      setLocalStream(null)
    }

    setRemoteStreams([])
    setIsCallActive(false)
  }

  return (
    <div className="w-full h-screen bg-black flex flex-col">
      {/* Error message */}
      {error && <div className="bg-red-500 text-white p-4 text-center">{error}</div>}

      {/* Video grid */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 p-4 overflow-auto">
        {/* Local video */}
        <Card className="bg-gray-900 overflow-hidden relative">
          <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded">
            {user?.name} (You)
          </div>
        </Card>

        {/* Remote videos */}
        {remoteStreams.map((remote) => (
          <Card key={remote.userId} className="bg-gray-900 overflow-hidden relative">
            <video autoPlay playsInline srcObject={remote.stream} className="w-full h-full object-cover" />
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded">
              {remote.userName}
            </div>
          </Card>
        ))}
      </div>

      {/* Controls */}
      <div className="bg-gray-900 border-t border-gray-700 p-4 flex justify-center gap-4">
        {!isCallActive ? (
          <Button onClick={joinCall} disabled={loading} className="bg-green-600 hover:bg-green-700" size="lg">
            {loading ? "Connecting..." : "Join Call"}
          </Button>
        ) : (
          <>
            <Button
              onClick={toggleMic}
              variant={isMicOn ? "default" : "destructive"}
              size="lg"
              className="rounded-full w-14 h-14 p-0"
            >
              {isMicOn ? <Mic size={24} /> : <MicOff size={24} />}
            </Button>

            <Button
              onClick={toggleVideo}
              variant={isVideoOn ? "default" : "destructive"}
              size="lg"
              className="rounded-full w-14 h-14 p-0"
            >
              {isVideoOn ? <Video size={24} /> : <VideoOff size={24} />}
            </Button>

            <Button onClick={endCall} variant="destructive" size="lg" className="rounded-full w-14 h-14 p-0">
              <PhoneOff size={24} />
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
