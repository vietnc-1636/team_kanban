import type { Server as IOServer } from 'socket.io'

/**
 * Global Socket.IO server instance
 * This is set by server.ts during initialization
 */
let globalSocketIO: IOServer | null = null

/**
 * Set the global Socket.IO instance
 * Called by server.ts during initialization
 */
export function setSocketIO(io: IOServer) {
  globalSocketIO = io
  console.log('Socket.IO instance registered globally')
}

/**
 * Get the global Socket.IO instance
 * Returns null if server hasn't initialized yet
 */
export function getSocketIO(): IOServer | null {
  return globalSocketIO
}
