'use client'

import { useEffect, useRef, useState } from 'react'
import { io, Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '@/types/socket'

type SocketIOClient = Socket<ServerToClientEvents, ClientToServerEvents>

/**
 * Hook to manage Socket.IO client connection
 */
export function useSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const socketRef = useRef<SocketIOClient | null>(null)

  useEffect(() => {
    // Initialize socket connection
    const socketPath = process.env.NEXT_PUBLIC_SOCKET_IO_PATH || '/api/socket'
    const socket: SocketIOClient = io({
      path: socketPath,
      autoConnect: true,
    })

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id)
      setIsConnected(true)
    })

    socket.on('disconnect', () => {
      console.log('Socket disconnected')
      setIsConnected(false)
    })

    socketRef.current = socket

    return () => {
      socket.disconnect()
    }
  }, [])

  const joinTeam = (teamId: string) => {
    socketRef.current?.emit('join-team', teamId)
  }

  const leaveTeam = (teamId: string) => {
    socketRef.current?.emit('leave-team', teamId)
  }

  return {
    socket: socketRef.current,
    isConnected,
    joinTeam,
    leaveTeam,
  }
}
