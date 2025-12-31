import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { getTeamById, getUserRole } from '@/lib/services/team'
import { KanbanBoard } from '@/components/kanban/KanbanBoard'

interface TeamPageProps {
  params: { teamId: string }
}

export default async function TeamPage({ params }: TeamPageProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  let team
  let userRole
  try {
    team = await getTeamById(params.teamId, session.user.id)
    userRole = await getUserRole(params.teamId, session.user.id)
  } catch (error) {
    redirect('/')
  }

  if (!userRole) {
    redirect('/')
  }

  return (
    <div>
      <KanbanBoard
        teamId={params.teamId}
        userId={session.user.id}
        userName={session.user.name || session.user.email || 'User'}
      />
    </div>
  )
}
