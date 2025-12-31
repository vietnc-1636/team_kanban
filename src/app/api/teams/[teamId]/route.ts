import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getTeamById, updateTeam, deleteTeam } from '@/lib/services/team'

/**
 * GET /api/teams/:teamId - Get team details
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { teamId } = params
    const team = await getTeamById(teamId, session.user.id)

    return NextResponse.json({ team })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error fetching team:', error)

    if (
      message.includes('không tồn tại') ||
      message.includes('không có quyền')
    ) {
      return NextResponse.json({ error: message }, { status: 404 })
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * PATCH /api/teams/:teamId - Update team details
 */
export async function PATCH(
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

    const team = await updateTeam(teamId, session.user.id, body)

    return NextResponse.json({ team })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error updating team:', error)

    if (message.includes('quyền')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * DELETE /api/teams/:teamId - Delete team
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { teamId: string } }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { teamId } = params
    await deleteTeam(teamId, session.user.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error deleting team:', error)

    if (message.includes('quyền')) {
      return NextResponse.json({ error: message }, { status: 403 })
    }

    return NextResponse.json({ error: message }, { status: 500 })
  }
}
