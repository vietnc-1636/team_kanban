import { RegisterForm } from '@/components/auth/RegisterForm'

export default function RegisterPage() {
  return (
    <div className="rounded-lg bg-white px-8 py-10 shadow">
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">
        Đăng ký tài khoản
      </h2>
      <RegisterForm />
    </div>
  )
}
