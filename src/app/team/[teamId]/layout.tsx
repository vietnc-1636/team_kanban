import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { getTeamById } from '@/lib/services/team'
import { TeamLayoutClient } from '@/components/team/TeamLayoutClient'
import { AppHeader } from '@/components/layout/AppHeader'

interface TeamLayoutProps {
  children: React.ReactNode
  params: { teamId: string }
}

export default async function TeamLayout({
  children,
  params,
}: TeamLayoutProps) {
  const session = await auth()
  if (!session?.user?.id) {
    redirect('/login')
  }

  let team
  try {
    team = await getTeamById(params.teamId, session.user.id)
  } catch (error) {
    redirect('/')
  }

  return (
    <>
      <AppHeader
        userName={session.user.name || undefined}
        userEmail={session.user.email || undefined}
      />
      <TeamLayoutClient team={team}>{children}</TeamLayoutClient>
    </>
  )
}
