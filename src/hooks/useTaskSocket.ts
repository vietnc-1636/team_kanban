import { useEffect, useCallback } from 'react'
import { useSocket } from '@/lib/websocket/client'
import type { Task } from '@/types/socket'

/**
 * Hook for task-specific Socket.IO events
 * Manages realtime task updates, creation, deletion, and editing indicators
 */
export function useTaskSocket(
  teamId: string | null,
  callbacks: {
    onTaskCreated?: (task: Task) => void
    onTaskUpdated?: (task: Task) => void
    onTaskDeleted?: (data: { taskId: string }) => void
    onUserEditing?: (data: {
      taskId: string
      userId: string
      userName: string
    }) => void
  }
) {
  const { socket, isConnected, joinTeam, leaveTeam } = useSocket()

  // Join/leave team room when teamId changes
  useEffect(() => {
    if (!teamId || !isConnected) return

    joinTeam(teamId)

    return () => {
      leaveTeam(teamId)
    }
  }, [teamId, isConnected, joinTeam, leaveTeam])

  // Register task event listeners
  useEffect(() => {
    if (!socket || !isConnected) return

    const { onTaskCreated, onTaskUpdated, onTaskDeleted, onUserEditing } =
      callbacks

    // Listen for task created
    if (onTaskCreated) {
      socket.on('task-created', onTaskCreated)
    }

    // Listen for task updated
    if (onTaskUpdated) {
      socket.on('task-updated', onTaskUpdated)
    }

    // Listen for task deleted
    if (onTaskDeleted) {
      socket.on('task-deleted', onTaskDeleted)
    }

    // Listen for user editing task
    if (onUserEditing) {
      socket.on('user-editing-task', onUserEditing)
    }

    // Cleanup listeners on unmount or callback changes
    return () => {
      if (onTaskCreated) {
        socket.off('task-created', onTaskCreated)
      }
      if (onTaskUpdated) {
        socket.off('task-updated', onTaskUpdated)
      }
      if (onTaskDeleted) {
        socket.off('task-deleted', onTaskDeleted)
      }
      if (onUserEditing) {
        socket.off('user-editing-task', onUserEditing)
      }
    }
  }, [socket, isConnected, callbacks])

  // Emit user editing task event
  const emitUserEditing = useCallback(
    (taskId: string, userId: string, userName: string) => {
      if (!socket || !isConnected) return

      socket.emit('user-editing-task', { taskId, userId, userName })
    },
    [socket, isConnected]
  )

  return {
    connected: isConnected,
    emitUserEditing,
  }
}
