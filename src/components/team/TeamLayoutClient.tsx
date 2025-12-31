'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface Team {
  id: string
  name: string
}

interface TeamLayoutClientProps {
  team: Team
  children: React.ReactNode
}

export function TeamLayoutClient({ team, children }: TeamLayoutClientProps) {
  const pathname = usePathname()
  const isSettings = pathname.includes('/settings')

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div>
              <Link
                href="/"
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                ← Về trang chủ
              </Link>
              <h1 className="mt-2 text-2xl font-bold text-gray-900">
                {team.name}
              </h1>
            </div>
          </div>

          {/* Navigation tabs */}
          <nav className="-mb-px flex space-x-8">
            <Link
              href={`/team/${team.id}`}
              className={`border-b-2 px-1 py-4 text-sm font-medium ${
                !isSettings
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              Board
            </Link>
            <Link
              href={`/team/${team.id}/settings`}
              className={`border-b-2 px-1 py-4 text-sm font-medium ${
                isSettings
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
              }`}
            >
              Settings
            </Link>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  )
}
