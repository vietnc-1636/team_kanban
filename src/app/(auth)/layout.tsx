import Link from 'next/link'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        {/* Logo/Brand */}
        <div className="text-center">
          <Link href="/" className="inline-block">
            <h1 className="text-3xl font-bold text-gray-900">Team Kanban</h1>
          </Link>
          <p className="mt-2 text-sm text-gray-600">
            Quản lý công việc nhóm hiệu quả
          </p>
        </div>

        {/* Auth form content */}
        {children}
      </div>
    </div>
  )
}
