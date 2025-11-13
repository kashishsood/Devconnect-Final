const rooms = new Map()

export function setupVideoCallHandlers(socket, io) {
  // Join a video call room
  socket.on("join-room", (data) => {
    const { roomId, userId, userName } = data

    console.log(`[Video Call] ${userName} (${userId}) joining room: ${roomId}`)

    // Get or create room
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        participants: [],
        createdAt: new Date(),
      })
    }

    const room = rooms.get(roomId)

    // Add participant to room
    const participant = {
      socketId: socket.id,
      userId,
      userName,
      joinedAt: new Date(),
    }

    room.participants.push(participant)

    // Join socket to room
    socket.join(roomId)

    // Notify existing participants about new user
    socket.to(roomId).emit("user-joined", {
      socketId: socket.id,
      userId,
      userName,
      participants: room.participants,
    })

    // Send existing participants to new user
    socket.emit("room-participants", {
      participants: room.participants.filter((p) => p.socketId !== socket.id),
      roomId,
    })

    console.log(`[Video Call] Room ${roomId} now has ${room.participants.length} participants`)
  })

  // Handle WebRTC offer
  socket.on("send-offer", (data) => {
    const { to, offer, from, fromName } = data

    console.log(`[WebRTC] Offer sent from ${fromName} to ${to}`)

    io.to(to).emit("receive-offer", {
      from,
      fromName,
      offer,
    })
  })

  // Handle WebRTC answer
  socket.on("send-answer", (data) => {
    const { to, answer, from, fromName } = data

    console.log(`[WebRTC] Answer sent from ${fromName} to ${to}`)

    io.to(to).emit("receive-answer", {
      from,
      fromName,
      answer,
    })
  })

  // Handle ICE candidates
  socket.on("send-ice-candidate", (data) => {
    const { to, candidate, from } = data

    io.to(to).emit("receive-ice-candidate", {
      from,
      candidate,
    })
  })

  // Handle call rejection
  socket.on("reject-call", (data) => {
    const { to, from, fromName } = data

    console.log(`[Video Call] Call rejected by ${fromName}`)

    io.to(to).emit("call-rejected", {
      from,
      fromName,
      reason: "User rejected the call",
    })
  })

  // Handle call end
  socket.on("end-call", (data) => {
    const { roomId, userId } = data

    console.log(`[Video Call] Call ended by user ${userId} in room ${roomId}`)

    socket.to(roomId).emit("call-ended", {
      userId,
    })
  })

  // Leave room
  socket.on("leave-room", (data) => {
    const { roomId, userId, userName } = data

    console.log(`[Video Call] ${userName} leaving room: ${roomId}`)

    const room = rooms.get(roomId)
    if (room) {
      room.participants = room.participants.filter((p) => p.socketId !== socket.id)

      if (room.participants.length === 0) {
        rooms.delete(roomId)
        console.log(`[Video Call] Room ${roomId} deleted (empty)`)
      } else {
        socket.to(roomId).emit("user-left", {
          userId,
          userName,
          remainingParticipants: room.participants,
        })
      }
    }

    socket.leave(roomId)
  })

  // Get room info
  socket.on("get-room-info", (data) => {
    const { roomId } = data
    const room = rooms.get(roomId)

    socket.emit("room-info", {
      roomId,
      participantCount: room ? room.participants.length : 0,
      participants: room ? room.participants : [],
    })
  })
}
