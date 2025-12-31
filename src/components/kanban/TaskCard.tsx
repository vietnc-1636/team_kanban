import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, TaskStatus } from '@prisma/client'

interface TaskWithRelations extends Omit<Task, 'createdAt' | 'updatedAt'> {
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

interface TaskCardProps {
  task: TaskWithRelations
  isEditing?: boolean
  editingUser?: string
  onClick?: () => void
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  BACKLOG: 'bg-gray-100 text-gray-700',
  TODO: 'bg-blue-100 text-blue-700',
  IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
  REVIEW: 'bg-purple-100 text-purple-700',
  DONE: 'bg-green-100 text-green-700',
}

export function TaskCard({
  task,
  isEditing = false,
  editingUser,
  onClick,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        group relative rounded-lg border bg-white p-4 shadow-sm
        transition-all hover:shadow-md
        ${isDragging ? 'opacity-50 cursor-grabbing' : 'cursor-grab'}
        ${isEditing ? 'ring-2 ring-blue-400' : ''}
      `}
      onClick={onClick}
    >
      {/* Editing indicator */}
      {isEditing && editingUser && (
        <div className="absolute -top-2 right-2 rounded-full bg-blue-500 px-2 py-0.5 text-xs text-white">
          {editingUser} is editing
        </div>
      )}

      {/* Task title */}
      <h3 className="mb-2 font-medium text-gray-900">{task.title}</h3>

      {/* Task description */}
      {task.description && (
        <p className="mb-3 text-sm text-gray-600 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Task metadata */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        {/* Assignee */}
        <div className="flex items-center gap-1">
          {task.assignee ? (
            <>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-700">
                {(task.assignee.displayName ||
                  task.assignee.email)[0].toUpperCase()}
              </span>
              <span>{task.assignee.displayName || task.assignee.email}</span>
            </>
          ) : (
            <span className="text-gray-400">Unassigned</span>
          )}
        </div>

        {/* Status badge */}
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[task.status]}`}
        >
          {task.status.replace('_', ' ')}
        </span>
      </div>
    </div>
  )
}
