import { LoginForm } from '@/components/auth/LoginForm'

export default function LoginPage() {
  return (
    <div className="rounded-lg bg-white px-8 py-10 shadow">
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">
        Đăng nhập
      </h2>
      <LoginForm />
    </div>
  )
}
