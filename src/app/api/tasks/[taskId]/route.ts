import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/utils'
import {
  findTaskById,
  updateTask,
  deleteTask,
  type UpdateTaskInput,
} from '@/lib/services/task'
import { TaskStatus } from '@prisma/client'
import { getSocketIO } from '@/lib/websocket/instance'
import { emitTaskUpdated, emitTaskDeleted } from '@/lib/websocket/server'

/**
 * GET /api/tasks/:taskId
 * Fetch a single task by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { taskId } = params
    const task = await findTaskById(taskId, user.id)

    return NextResponse.json({ task })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'

    if (message.includes('not found')) {
      return NextResponse.json({ error: message }, { status: 404 })
    }

    if (message.includes('not a member')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    console.error('Error fetching task:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/tasks/:taskId
 * Update a task
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { taskId } = params
    const body = await request.json()

    // Validate input
    const input: UpdateTaskInput = {}

    if (body.title !== undefined) {
      if (typeof body.title !== 'string' || !body.title.trim()) {
        return NextResponse.json(
          { error: 'Title must be a non-empty string' },
          { status: 400 }
        )
      }
      input.title = body.title.trim()
    }

    if (body.description !== undefined) {
      input.description = body.description?.trim() || null
    }

    if (body.assigneeId !== undefined) {
      input.assigneeId = body.assigneeId || null
    }

    if (body.status !== undefined) {
      if (!Object.values(TaskStatus).includes(body.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
      }
      input.status = body.status
    }

    const task = await updateTask(taskId, user.id, input)

    // Emit Socket.IO event
    const io = getSocketIO()
    if (io) {
      emitTaskUpdated(io, task.teamId, task)
    }

    return NextResponse.json({ task })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'

    if (message.includes('not found')) {
      return NextResponse.json({ error: message }, { status: 404 })
    }

    if (message.includes('not a member')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    console.error('Error updating task:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/tasks/:taskId
 * Delete a task
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { taskId: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { taskId } = params

    // Get task before deleting to emit event with teamId
    const task = await findTaskById(taskId, user.id)
    const teamId = task.teamId

    const result = await deleteTask(taskId, user.id)

    // Emit Socket.IO event
    const io = getSocketIO()
    if (io) {
      emitTaskDeleted(io, teamId, taskId)
    }

    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'

    if (message.includes('not found')) {
      return NextResponse.json({ error: message }, { status: 404 })
    }

    if (message.includes('not a member') || message.includes('can delete')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    console.error('Error deleting task:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
