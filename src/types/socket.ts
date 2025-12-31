/**
 * WebSocket event types for Socket.IO
 */

export interface Task {
  id: string
  title: string
  description: string | null
  status: 'BACKLOG' | 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE'
  teamId: string
  creatorId: string
  assigneeId: string | null
  createdAt: Date | string
  updatedAt: Date | string
  creator: {
    id: string
    email: string
    displayName: string | null
  }
  assignee: {
    id: string
    email: string
    displayName: string | null
  } | null
}

export interface ServerToClientEvents {
  // Task events
  'task-created': (task: Task) => void
  'task-updated': (task: Task) => void
  'task-deleted': (data: { taskId: string }) => void

  // User activity events
  'user-editing-task': (data: {
    taskId: string
    userId: string
    userName: string
  }) => void
}

export interface ClientToServerEvents {
  // Room management
  'join-team': (teamId: string) => void
  'leave-team': (teamId: string) => void

  // User activity
  'user-editing-task': (data: {
    taskId: string
    userId: string
    userName: string
  }) => void
}

export interface InterServerEvents {
  ping: () => void
}

export interface SocketData {
  userId?: string
  teamId?: string
}
