import { prisma } from '@/lib/prisma'
import type { Prisma, TaskStatus } from '@prisma/client'

/**
 * Task Service
 * Handles CRUD operations and business logic for tasks
 */

export interface CreateTaskInput {
  title: string
  description?: string
  teamId: string
  creatorId: string
  assigneeId?: string
  status?: TaskStatus
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  assigneeId?: string | null
  status?: TaskStatus
}

/**
 * Create a new task
 */
export async function createTask(input: CreateTaskInput) {
  const { title, description, teamId, creatorId, assigneeId, status } = input

  // Verify creator is team member
  const membership = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId: creatorId,
        teamId,
      },
    },
  })

  if (!membership) {
    throw new Error('Creator is not a member of this team')
  }

  // Verify assignee is team member (if provided)
  if (assigneeId) {
    const assigneeMembership = await prisma.teamMember.findUnique({
      where: {
        userId_teamId: {
          userId: assigneeId,
          teamId,
        },
      },
    })

    if (!assigneeMembership) {
      throw new Error('Assignee is not a member of this team')
    }
  }

  // Create task with status history
  const task = await prisma.task.create({
    data: {
      title,
      description,
      teamId,
      creatorId,
      assigneeId,
      status: status || 'BACKLOG',
      statusHistory: {
        create: {
          oldStatus: 'BACKLOG',
          newStatus: status || 'BACKLOG',
          changedById: creatorId,
        },
      },
    },
    include: {
      creator: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      assignee: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      statusHistory: {
        orderBy: {
          changedAt: 'desc',
        },
        take: 1,
      },
    },
  })

  return task
}

/**
 * Find all tasks for a team
 */
export async function findTasksByTeam(teamId: string, userId: string) {
  // Verify user is team member
  const membership = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  })

  if (!membership) {
    throw new Error('User is not a member of this team')
  }

  const tasks = await prisma.task.findMany({
    where: { teamId },
    include: {
      creator: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      assignee: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  })

  return tasks
}

/**
 * Find task by ID
 */
export async function findTaskById(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      creator: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      assignee: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      statusHistory: {
        include: {
          changedBy: {
            select: {
              id: true,
              email: true,
              displayName: true,
            },
          },
        },
        orderBy: {
          changedAt: 'desc',
        },
      },
    },
  })

  if (!task) {
    throw new Error('Task not found')
  }

  // Verify user is team member
  const membership = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId: task.teamId,
      },
    },
  })

  if (!membership) {
    throw new Error('User is not a member of this team')
  }

  return task
}

/**
 * Update task
 */
export async function updateTask(
  taskId: string,
  userId: string,
  input: UpdateTaskInput
) {
  // Get task and verify permissions
  const existingTask = await prisma.task.findUnique({
    where: { id: taskId },
  })

  if (!existingTask) {
    throw new Error('Task not found')
  }

  // Verify user is team member
  const membership = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId: existingTask.teamId,
      },
    },
  })

  if (!membership) {
    throw new Error('User is not a member of this team')
  }

  // Verify assignee is team member (if changing assignee)
  if (input.assigneeId !== undefined && input.assigneeId !== null) {
    const assigneeMembership = await prisma.teamMember.findUnique({
      where: {
        userId_teamId: {
          userId: input.assigneeId,
          teamId: existingTask.teamId,
        },
      },
    })

    if (!assigneeMembership) {
      throw new Error('Assignee is not a member of this team')
    }
  }

  // Update task
  const updateData: Prisma.TaskUpdateInput = {}

  if (input.title !== undefined) updateData.title = input.title
  if (input.description !== undefined)
    updateData.description = input.description
  if (input.assigneeId !== undefined) {
    updateData.assignee = input.assigneeId
      ? { connect: { id: input.assigneeId } }
      : { disconnect: true }
  }

  // If status changed, create status history entry
  if (input.status !== undefined && input.status !== existingTask.status) {
    updateData.status = input.status
    updateData.statusHistory = {
      create: {
        oldStatus: existingTask.status,
        newStatus: input.status,
        changedById: userId,
      },
    }
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: updateData,
    include: {
      creator: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      assignee: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
      statusHistory: {
        orderBy: {
          changedAt: 'desc',
        },
        take: 1,
      },
    },
  })

  return task
}

/**
 * Delete task
 */
export async function deleteTask(taskId: string, userId: string) {
  // Get task and verify permissions
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      team: {
        include: {
          members: {
            where: { userId },
          },
        },
      },
    },
  })

  if (!task) {
    throw new Error('Task not found')
  }

  // Verify user is team member
  const membership = task.team.members[0]
  if (!membership) {
    throw new Error('User is not a member of this team')
  }

  // Only creator or team owner/admin can delete
  const isCreator = task.creatorId === userId
  const isOwnerOrAdmin =
    membership.role === 'OWNER' || membership.role === 'ADMIN'

  if (!isCreator && !isOwnerOrAdmin) {
    throw new Error('Only task creator or team owner/admin can delete tasks')
  }

  // Delete task (cascade will delete status history)
  await prisma.task.delete({
    where: { id: taskId },
  })

  return { success: true, taskId }
}

/**
 * Check if user is team member
 */
export async function isTeamMember(userId: string, teamId: string) {
  const membership = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  })

  return !!membership
}

/**
 * Get task status history
 */
export async function getTaskStatusHistory(taskId: string, userId: string) {
  // Verify task exists and user has access
  const task = await findTaskById(taskId, userId)

  const history = await prisma.taskStatusHistory.findMany({
    where: { taskId },
    include: {
      changedBy: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
    },
    orderBy: {
      changedAt: 'desc',
    },
  })

  return history
}
