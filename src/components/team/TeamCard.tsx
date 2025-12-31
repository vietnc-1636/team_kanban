import Link from 'next/link'
import {
  UserGroupIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/react/24/outline'
import type { TeamRole } from '@prisma/client'

interface TeamCardProps {
  id: string
  name: string
  memberCount: number
  taskCount: number
  userRole: TeamRole
}

export function TeamCard({
  id,
  name,
  memberCount,
  taskCount,
  userRole,
}: TeamCardProps) {
  const getRoleColor = (role: TeamRole) => {
    switch (role) {
      case 'OWNER':
        return 'text-purple-600'
      case 'ADMIN':
        return 'text-blue-600'
      default:
        return 'text-gray-600'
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
    <Link
      href={`/team/${id}`}
      className="group rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition hover:border-blue-300 hover:shadow-md"
    >
      <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600">
        {name}
      </h3>

      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <UserGroupIcon className="h-4 w-4" />
          <span>
            {memberCount} {memberCount === 1 ? 'thành viên' : 'thành viên'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <ClipboardDocumentListIcon className="h-4 w-4" />
          <span>
            {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
        <span className={`text-sm font-medium ${getRoleColor(userRole)}`}>
          {getRoleLabel(userRole)}
        </span>
        <span className="text-sm text-gray-400 group-hover:text-blue-500">
          Xem chi tiết →
        </span>
      </div>
    </Link>
  )
}
