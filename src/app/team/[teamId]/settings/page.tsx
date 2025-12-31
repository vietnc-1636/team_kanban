import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { getTeamById, getUserRole } from '@/lib/services/team'
import { TeamSettingsContent } from '@/components/team/TeamSettingsContent'

interface TeamSettingsPageProps {
  params: { teamId: string }
}

export default async function TeamSettingsPage({
  params,
}: TeamSettingsPageProps) {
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

  // Only owner and admin can access settings
  if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
    redirect(`/team/${params.teamId}`)
  }

  return (
    <TeamSettingsContent
      team={team}
      currentUserId={session.user.id}
      currentUserRole={userRole}
    />
  )
}
