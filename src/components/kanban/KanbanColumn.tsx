import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { TaskStatus } from '@prisma/client'
import { TaskCard } from './TaskCard'

interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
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

interface KanbanColumnProps {
  status: TaskStatus
  title: string
  tasks: Task[]
  editingTasks?: Map<string, { userId: string; userName: string }>
  onTaskClick?: (task: Task) => void
}

const COLUMN_COLORS: Record<TaskStatus, string> = {
  BACKLOG: 'bg-gray-50 border-gray-200',
  TODO: 'bg-blue-50 border-blue-200',
  IN_PROGRESS: 'bg-yellow-50 border-yellow-200',
  REVIEW: 'bg-purple-50 border-purple-200',
  DONE: 'bg-green-50 border-green-200',
}

export function KanbanColumn({
  status,
  title,
  tasks,
  editingTasks = new Map(),
  onTaskClick,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  })

  return (
    <div
      ref={setNodeRef}
      className={`
        flex h-full flex-col rounded-lg border-2 p-4
        transition-colors
        ${COLUMN_COLORS[status]}
        ${isOver ? 'ring-2 ring-blue-400 ring-opacity-50' : ''}
      `}
    >
      {/* Column header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-700">
          {tasks.length}
        </span>
      </div>

      {/* Task list */}
      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex-1 space-y-3 overflow-y-auto">
          {tasks.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-sm text-gray-400">
              Drop tasks here
            </div>
          ) : (
            tasks.map((task) => {
              const editingInfo = editingTasks.get(task.id)
              return (
                <TaskCard
                  key={task.id}
                  task={task}
                  isEditing={!!editingInfo}
                  editingUser={editingInfo?.userName}
                  onClick={() => onTaskClick?.(task)}
                />
              )
            })
          )}
        </div>
      </SortableContext>
    </div>
  )
}
