import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { removeTeamMember } from '@/lib/services/team'

/**
 * DELETE /api/teams/:teamId/members/:userId - Remove member from team
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { teamId: string; userId: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { teamId, userId } = params

    await removeTeamMember({
      teamId,
      userId,
      requesterId: session.user.id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error removing team member:', error)

    if (message.includes('quyền') || message.includes('Không thể xóa')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    if (message.includes('không tồn tại')) {
      return NextResponse.json({ error: message }, { status: 404 })
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
