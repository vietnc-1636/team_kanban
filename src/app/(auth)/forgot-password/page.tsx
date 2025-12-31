import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

export default function ForgotPasswordPage() {
  return (
    <div className="rounded-lg bg-white px-8 py-10 shadow">
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">
        Quên mật khẩu
      </h2>
      <ForgotPasswordForm />
    </div>
  )
}
