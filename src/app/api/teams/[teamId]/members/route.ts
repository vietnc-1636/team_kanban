import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { addTeamMember } from '@/lib/services/team'
import { TeamRole } from '@prisma/client'

/**
 * POST /api/teams/:teamId/members - Add member to team
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { teamId } = params
    const body = await request.json()
    const { email, role } = body

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email là bắt buộc' }, { status: 400 })
    }

    // Validate role if provided
    const validRoles = [TeamRole.MEMBER, TeamRole.ADMIN]
    const memberRole =
      role && validRoles.includes(role) ? role : TeamRole.MEMBER

    const member = await addTeamMember({
      teamId,
      email,
      role: memberRole,
      requesterId: session.user.id,
    })

    return NextResponse.json({ member }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error adding team member:', error)

    if (message.includes('quyền')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    if (
      message.includes('không tìm thấy') ||
      message.includes('đã là thành viên')
    ) {
      return NextResponse.json({ error: message }, { status: 400 })
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
