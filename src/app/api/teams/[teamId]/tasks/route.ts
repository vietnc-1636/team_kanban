import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth/utils'
import {
  findTasksByTeam,
  createTask,
  type CreateTaskInput,
} from '@/lib/services/task'
import { TaskStatus } from '@prisma/client'
import { getSocketIO } from '@/lib/websocket/instance'
import { emitTaskCreated } from '@/lib/websocket/server'

/**
 * GET /api/teams/:teamId/tasks
 * Fetch all tasks for a team
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { teamId } = params
    const tasks = await findTasksByTeam(teamId, user.id)

    return NextResponse.json({ tasks })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'

    if (message.includes('not a member')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    console.error('Error fetching tasks:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/teams/:teamId/tasks
 * Create a new task
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const user = await getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { teamId } = params
    const body = await request.json()

    // Validate input
    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Validate status if provided
    if (body.status && !Object.values(TaskStatus).includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const input: CreateTaskInput = {
      title: body.title.trim(),
      description: body.description?.trim() || undefined,
      teamId,
      creatorId: user.id,
      assigneeId: body.assigneeId || undefined,
      status: body.status || 'BACKLOG',
    }

    const task = await createTask(input)

    // Emit Socket.IO event
    const io = getSocketIO()
    if (io) {
      emitTaskCreated(io, teamId, task)
    }

    return NextResponse.json({ task }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'

    if (message.includes('not a member')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    console.error('Error creating task:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
