'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { TaskStatus } from '@prisma/client'
import { KanbanColumn } from './KanbanColumn'
import { TaskCard } from './TaskCard'
import { useTaskSocket } from '@/hooks/useTaskSocket'
import type { Task } from '@/types/socket'
import { Loading } from '../ui/Loading'
import { toast } from '../ui/Toast'

interface KanbanBoardProps {
  teamId: string
  userId: string
  userName: string
}

const COLUMNS: { status: TaskStatus; title: string }[] = [
  { status: 'BACKLOG', title: 'Backlog' },
  { status: 'TODO', title: 'To Do' },
  { status: 'IN_PROGRESS', title: 'In Progress' },
  { status: 'REVIEW', title: 'Review' },
  { status: 'DONE', title: 'Done' },
]

export function KanbanBoard({ teamId, userId, userName }: KanbanBoardProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [editingTasks, setEditingTasks] = useState<
    Map<string, { userId: string; userName: string }>
  >(new Map())

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement before drag starts
      },
    })
  )

  // Fetch initial tasks
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/teams/${teamId}/tasks`)

      if (!response.ok) {
        throw new Error('Failed to fetch tasks')
      }

      const data = await response.json()
      setTasks(data.tasks)
    } catch (error) {
      console.error('Error fetching tasks:', error)
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [teamId])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  // WebSocket callbacks
  const handleTaskCreated = useCallback((task: Task) => {
    setTasks((prev) => [...prev, task])
    toast.success('New task created')
  }, [])

  const handleTaskUpdated = useCallback((task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)))
  }, [])

  const handleTaskDeleted = useCallback(({ taskId }: { taskId: string }) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
    toast.info('Task deleted')
  }, [])

  const handleUserEditing = useCallback(
    ({
      taskId,
      userId: editingUserId,
      userName: editingUserName,
    }: {
      taskId: string
      userId: string
      userName: string
    }) => {
      if (editingUserId === userId) return // Ignore own edits

      setEditingTasks((prev) => {
        const next = new Map(prev)
        next.set(taskId, { userId: editingUserId, userName: editingUserName })
        return next
      })

      // Clear editing indicator after 3 seconds
      setTimeout(() => {
        setEditingTasks((prev) => {
          const next = new Map(prev)
          next.delete(taskId)
          return next
        })
      }, 3000)
    },
    [userId]
  )

  // Initialize WebSocket
  const { connected, emitUserEditing } = useTaskSocket(teamId, {
    onTaskCreated: handleTaskCreated,
    onTaskUpdated: handleTaskUpdated,
    onTaskDeleted: handleTaskDeleted,
    onUserEditing: handleUserEditing,
  })

  // Group tasks by status
  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      BACKLOG: [],
      TODO: [],
      IN_PROGRESS: [],
      REVIEW: [],
      DONE: [],
    }

    tasks.forEach((task) => {
      grouped[task.status].push(task)
    })

    return grouped
  }, [tasks])

  // Drag handlers
  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    if (task) {
      setActiveTask(task)
      emitUserEditing(task.id, userId, userName)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const activeTask = tasks.find((t) => t.id === active.id)
    const overStatus = over.id as TaskStatus

    if (activeTask && COLUMNS.some((c) => c.status === overStatus)) {
      // Optimistic update
      setTasks((prev) =>
        prev.map((t) => (t.id === active.id ? { ...t, status: overStatus } : t))
      )
    }
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event

    setActiveTask(null)

    if (!over) {
      // Revert optimistic update if dropped outside
      await fetchTasks()
      return
    }

    const taskId = active.id as string
    const newStatus = over.id as TaskStatus

    const task = tasks.find((t) => t.id === taskId)
    if (!task || task.status === newStatus) return

    try {
      // Update task via API
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (!response.ok) {
        throw new Error('Failed to update task')
      }

      // API will emit WebSocket event, no need to update state here
    } catch (error) {
      console.error('Error updating task:', error)
      toast.error('Failed to move task')
      // Revert optimistic update
      await fetchTasks()
    }
  }

  const handleTaskClick = (task: Task) => {
    emitUserEditing(task.id, userId, userName)
    // TODO: Open task edit modal
    console.log('Task clicked:', task)
  }

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loading text="Loading board..." />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Connection status */}
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Kanban Board</h1>
        <div className="flex items-center gap-2 text-sm">
          <div
            className={`h-2 w-2 rounded-full ${connected ? 'bg-green-500' : 'bg-red-500'}`}
          />
          <span className="text-gray-600">
            {connected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid flex-1 grid-cols-5 gap-4 overflow-hidden">
          {COLUMNS.map(({ status, title }) => (
            <KanbanColumn
              key={status}
              status={status}
              title={title}
              tasks={tasksByStatus[status]}
              editingTasks={editingTasks}
              onTaskClick={handleTaskClick}
            />
          ))}
        </div>

        {/* Drag overlay */}
        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
