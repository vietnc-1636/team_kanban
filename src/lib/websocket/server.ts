import type { Server as HTTPServer } from 'http'
import type { Socket as NetSocket } from 'net'
import type { Server as IOServer, Socket } from 'socket.io'
import {
  type ClientToServerEvents,
  type ServerToClientEvents,
  type InterServerEvents,
  type SocketData,
} from '@/types/socket'

interface SocketServer extends HTTPServer {
  io?: IOServer<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >
}

interface SocketWithIO extends NetSocket {
  server: SocketServer
}

/**
 * Initialize Socket.IO server
 */
export function initSocketIO(io: IOServer) {
  io.on('connection', (socket: Socket) => {
    console.log('Client connected:', socket.id)

    // Handle joining team room
    socket.on('join-team', (teamId: string) => {
      socket.join(`team:${teamId}`)
      console.log(`Socket ${socket.id} joined team:${teamId}`)
    })

    // Handle leaving team room
    socket.on('leave-team', (teamId: string) => {
      socket.leave(`team:${teamId}`)
      console.log(`Socket ${socket.id} left team:${teamId}`)
    })

    // Handle user editing task
    socket.on('user-editing-task', ({ taskId, userId, userName }) => {
      socket.broadcast.emit('user-editing-task', { taskId, userId, userName })
    })

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id)
    })
  })

  return io
}

/**
 * Emit task created event to team room
 */
export function emitTaskCreated(io: IOServer, teamId: string, task: any) {
  io.to(`team:${teamId}`).emit('task-created', task)
}

/**
 * Emit task updated event to team room
 */
export function emitTaskUpdated(io: IOServer, teamId: string, task: any) {
  io.to(`team:${teamId}`).emit('task-updated', task)
}

/**
 * Emit task deleted event to team room
 */
export function emitTaskDeleted(io: IOServer, teamId: string, taskId: string) {
  io.to(`team:${teamId}`).emit('task-deleted', { taskId })
}
