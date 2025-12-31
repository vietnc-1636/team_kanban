import { prisma } from '@/lib/prisma'
import { TeamRole } from '@prisma/client'

/**
 * Team Service
 * Handles team creation, member management, and permission checking
 */

export interface CreateTeamInput {
  name: string
  ownerId: string
}

export interface AddMemberInput {
  teamId: string
  email: string
  role?: TeamRole
  requesterId: string
}

export interface RemoveMemberInput {
  teamId: string
  userId: string
  requesterId: string
}

/**
 * Create a new team with owner as first member
 */
export async function createTeam({ name, ownerId }: CreateTeamInput) {
  // Validate input
  if (!name || name.trim().length === 0) {
    throw new Error('Tên team không được để trống')
  }

  if (name.length > 100) {
    throw new Error('Tên team không được quá 100 ký tự')
  }

  // Create team and add owner as first member in a transaction
  const team = await prisma.team.create({
    data: {
      name: name.trim(),
      ownerId,
      members: {
        create: {
          userId: ownerId,
          role: TeamRole.OWNER,
        },
      },
    },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              displayName: true,
            },
          },
        },
      },
    },
  })

  return team
}

/**
 * Get team by ID with members
 */
export async function getTeamById(teamId: string, userId?: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              displayName: true,
            },
          },
        },
        orderBy: {
          joinedAt: 'asc',
        },
      },
    },
  })

  if (!team) {
    throw new Error('Team không tồn tại')
  }

  // Check if user has access to this team
  if (userId) {
    const isMember = team.members.some((m) => m.userId === userId)
    if (!isMember) {
      throw new Error('Bạn không có quyền truy cập team này')
    }
  }

  return team
}

/**
 * Get all teams for a user with task counts
 */
export async function getUserTeams(userId: string) {
  const teamMembers = await prisma.teamMember.findMany({
    where: { userId },
    include: {
      team: {
        include: {
          members: {
            select: {
              userId: true,
              role: true,
            },
          },
          tasks: {
            select: {
              id: true,
              status: true,
            },
          },
        },
      },
    },
    orderBy: {
      joinedAt: 'desc',
    },
  })

  return teamMembers.map((tm) => ({
    ...tm.team,
    userRole: tm.role,
    taskCount: tm.team.tasks.length,
    tasks: undefined, // Remove full task objects from response
  }))
}

/**
 * Check if user has permission (owner or admin)
 */
export async function hasTeamPermission(
  teamId: string,
  userId: string
): Promise<boolean> {
  const member = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  })

  return member?.role === TeamRole.OWNER || member?.role === TeamRole.ADMIN
}

/**
 * Get user's role in team
 */
export async function getUserRole(
  teamId: string,
  userId: string
): Promise<TeamRole | null> {
  const member = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  })

  return member?.role ?? null
}

/**
 * Add member to team by email
 */
export async function addTeamMember({
  teamId,
  email,
  role = TeamRole.MEMBER,
  requesterId,
}: AddMemberInput) {
  // Check requester permission
  const hasPermission = await hasTeamPermission(teamId, requesterId)
  if (!hasPermission) {
    throw new Error('Chỉ owner và admin mới có thể thêm thành viên')
  }

  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: {
      id: true,
      email: true,
      displayName: true,
    },
  })

  if (!user) {
    throw new Error('Không tìm thấy người dùng với email này')
  }

  // Check if user is already a member
  const existingMember = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId: user.id,
        teamId,
      },
    },
  })

  if (existingMember) {
    throw new Error('Người dùng đã là thành viên của team')
  }

  // Validate role assignment
  const requesterRole = await getUserRole(teamId, requesterId)
  if (role === TeamRole.OWNER) {
    throw new Error('Không thể thêm member với role OWNER')
  }
  if (role === TeamRole.ADMIN && requesterRole !== TeamRole.OWNER) {
    throw new Error('Chỉ owner mới có thể thêm admin')
  }

  // Add member
  const member = await prisma.teamMember.create({
    data: {
      userId: user.id,
      teamId,
      role,
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          displayName: true,
        },
      },
    },
  })

  return member
}

/**
 * Remove member from team
 */
export async function removeTeamMember({
  teamId,
  userId,
  requesterId,
}: RemoveMemberInput) {
  // Check requester permission
  const hasPermission = await hasTeamPermission(teamId, requesterId)
  if (!hasPermission) {
    throw new Error('Chỉ owner và admin mới có thể xóa thành viên')
  }

  // Get member to remove
  const memberToRemove = await prisma.teamMember.findUnique({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  })

  if (!memberToRemove) {
    throw new Error('Thành viên không tồn tại trong team')
  }

  // Cannot remove owner
  if (memberToRemove.role === TeamRole.OWNER) {
    throw new Error('Không thể xóa owner khỏi team')
  }

  // Admin can only remove members, not other admins
  const requesterRole = await getUserRole(teamId, requesterId)
  if (
    requesterRole === TeamRole.ADMIN &&
    memberToRemove.role === TeamRole.ADMIN
  ) {
    throw new Error('Admin không thể xóa admin khác')
  }

  // Remove member
  await prisma.teamMember.delete({
    where: {
      userId_teamId: {
        userId,
        teamId,
      },
    },
  })

  return { success: true }
}

/**
 * Update team details
 */
export async function updateTeam(
  teamId: string,
  userId: string,
  data: { name?: string }
) {
  // Check permission
  const hasPermission = await hasTeamPermission(teamId, userId)
  if (!hasPermission) {
    throw new Error('Chỉ owner và admin mới có thể cập nhật team')
  }

  if (data.name) {
    if (data.name.trim().length === 0) {
      throw new Error('Tên team không được để trống')
    }
    if (data.name.length > 100) {
      throw new Error('Tên team không được quá 100 ký tự')
    }
  }

  const team = await prisma.team.update({
    where: { id: teamId },
    data: {
      ...(data.name && { name: data.name.trim() }),
    },
    include: {
      members: {
        include: {
          user: {
            select: {
              id: true,
              email: true,
              displayName: true,
            },
          },
        },
      },
    },
  })

  return team
}

/**
 * Delete team (owner only)
 */
export async function deleteTeam(teamId: string, userId: string) {
  const team = await prisma.team.findUnique({
    where: { id: teamId },
  })

  if (!team) {
    throw new Error('Team không tồn tại')
  }

  if (team.ownerId !== userId) {
    throw new Error('Chỉ owner mới có thể xóa team')
  }

  await prisma.team.delete({
    where: { id: teamId },
  })

  return { success: true }
}
