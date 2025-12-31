import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { createTeam, getUserTeams } from '@/lib/services/team'

/**
 * GET /api/teams - Get all teams for current user
 */
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const teams = await getUserTeams(session.user.id)

    return NextResponse.json({ teams })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error fetching teams:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/**
 * POST /api/teams - Create a new team
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name } = body

    if (!name || typeof name !== 'string') {
      return NextResponse.json(
        { error: 'Tên team là bắt buộc' },
        { status: 400 }
      )
    }

    const team = await createTeam({
      name,
      ownerId: session.user.id,
    })

    return NextResponse.json({ team }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error creating team:', error)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
