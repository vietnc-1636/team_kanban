'use client'

import { useState } from 'react'
import { TrashIcon, UserPlusIcon } from '@heroicons/react/24/outline'
import { Button } from '@/components/ui/Button'
import { AddMemberModal } from './AddMemberModal'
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

interface TeamMemberListProps {
  teamId: string
  members: TeamMember[]
  currentUserId: string
  currentUserRole: TeamRole
  onMemberRemoved?: () => void
}

export function TeamMemberList({
  teamId,
  members,
  currentUserId,
  currentUserRole,
  onMemberRemoved,
}: TeamMemberListProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [removingUserId, setRemovingUserId] = useState<string | null>(null)
  const [error, setError] = useState<string>('')

  const canManageMembers =
    currentUserRole === 'OWNER' || currentUserRole === 'ADMIN'

  const handleRemoveMember = async (userId: string) => {
    if (!confirm('Bạn có chắc muốn xóa thành viên này?')) {
      return
    }

    setError('')
    setRemovingUserId(userId)

    try {
      const response = await fetch(`/api/teams/${teamId}/members/${userId}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Đã xảy ra lỗi')
      }

      onMemberRemoved?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi')
    } finally {
      setRemovingUserId(null)
    }
  }

  const getRoleBadgeColor = (role: TeamRole) => {
    switch (role) {
      case 'OWNER':
        return 'bg-purple-100 text-purple-800'
      case 'ADMIN':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getRoleLabel = (role: TeamRole) => {
    switch (role) {
      case 'OWNER':
        return 'Owner'
      case 'ADMIN':
        return 'Admin'
      default:
        return 'Member'
    }
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">
          Thành viên ({members.length})
        </h3>
        {canManageMembers && (
          <Button
            variant="primary"
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2"
          >
            <UserPlusIcon className="h-5 w-5" />
            Thêm thành viên
          </Button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-md bg-red-50 p-3">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Members list */}
      <div className="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white">
        {members.map((member) => {
          const isCurrentUser = member.userId === currentUserId
          const canRemove =
            canManageMembers &&
            !isCurrentUser &&
            member.role !== 'OWNER' &&
            !(currentUserRole === 'ADMIN' && member.role === 'ADMIN')

          return (
            <div
              key={member.userId}
              className="flex items-center justify-between p-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900">
                    {member.user.displayName || member.user.email}
                    {isCurrentUser && (
                      <span className="ml-2 text-sm text-gray-500">(Bạn)</span>
                    )}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${getRoleBadgeColor(member.role)}`}
                  >
                    {getRoleLabel(member.role)}
                  </span>
                </div>
                <p className="text-sm text-gray-500">{member.user.email}</p>
              </div>

              {canRemove && (
                <Button
                  variant="secondary"
                  onClick={() => handleRemoveMember(member.userId)}
                  isLoading={removingUserId === member.userId}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700"
                >
                  <TrashIcon className="h-4 w-4" />
                  Xóa
                </Button>
              )}
            </div>
          )
        })}
      </div>

      {/* Add Member Modal */}
      {canManageMembers && (
        <AddMemberModal
          teamId={teamId}
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onMemberAdded={onMemberRemoved}
          canAddAdmin={currentUserRole === 'OWNER'}
        />
      )}
    </div>
  )
}
