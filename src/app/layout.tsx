import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Team Kanban',
  description: 'Ứng dụng quản lý công việc nhóm với Kanban board',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="vi">
      <body className="min-h-screen bg-gray-50 antialiased">{children}</body>
    </html>
  )
}
