import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { getUserTeams } from '@/lib/services/team'
import { CreateTeamButton } from '@/components/team/CreateTeamButton'
import { TeamCard } from '@/components/team/TeamCard'
import { AppHeader } from '@/components/layout/AppHeader'

export default async function Home() {
  const session = await auth()

  if (!session?.user?.id) {
    redirect('/login')
  }

  const teams = await getUserTeams(session.user.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader
        userName={session.user.name || undefined}
        userEmail={session.user.email || undefined}
      />

      <main>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Xin chào, {session.user.name || session.user.email}!
              </h1>
              <p className="mt-2 text-gray-600">
                Quản lý các team và task của bạn
              </p>
            </div>
            <CreateTeamButton />
          </div>

          {/* Teams List */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Các Team</h2>

            {teams.length === 0 ? (
              <div className="rounded-lg border-2 border-dashed border-gray-300 bg-white p-12 text-center">
                <h3 className="text-lg font-medium text-gray-900">
                  Chưa có team nào
                </h3>
                <p className="mt-2 text-gray-500">
                  Tạo team đầu tiên để bắt đầu quản lý công việc
                </p>
                <div className="mt-6">
                  <CreateTeamButton />
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {teams.map((team) => (
                  <TeamCard
                    key={team.id}
                    id={team.id}
                    name={team.name}
                    memberCount={team.members.length}
                    taskCount={team.taskCount || 0}
                    userRole={team.userRole}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
