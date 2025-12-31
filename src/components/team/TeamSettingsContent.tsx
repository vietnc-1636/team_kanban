'use client'

import { useRouter } from 'next/navigation'
import { TeamMemberList } from './TeamMemberList'
import type { TeamRole } from '@prisma/client'

interface TeamMember {
  userId: string
  role: TeamRole
  joinedAt: string | Date
  user: {
    id: string
    email: string
    displayName: string | null
  }
}

interface Team {
  id: string
  name: string
  ownerId: string
  createdAt: string | Date
  members: TeamMember[]
}

interface TeamSettingsContentProps {
  team: Team
  currentUserId: string
  currentUserRole: TeamRole
}

export function TeamSettingsContent({
  team,
  currentUserId,
  currentUserRole,
}: TeamSettingsContentProps) {
  const router = useRouter()

  const handleMemberChanged = () => {
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Team Settings</h2>
        <p className="mt-1 text-sm text-gray-500">
          Quản lý thành viên và cài đặt team
        </p>
      </div>

      {/* Team Info */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900">Thông tin Team</h3>
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-sm font-medium text-gray-500">
              Tên team
            </label>
            <p className="mt-1 text-gray-900">{team.name}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Team ID</label>
            <p className="mt-1 font-mono text-sm text-gray-900">{team.id}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">
              Ngày tạo
            </label>
            <p className="mt-1 text-gray-900">
              {new Date(team.createdAt).toLocaleDateString('vi-VN')}
            </p>
          </div>
        </div>
      </div>

      {/* Member Management */}
      <TeamMemberList
        teamId={team.id}
        members={team.members}
        currentUserId={currentUserId}
        currentUserRole={currentUserRole}
        onMemberRemoved={handleMemberChanged}
      />
    </div>
  )
}
