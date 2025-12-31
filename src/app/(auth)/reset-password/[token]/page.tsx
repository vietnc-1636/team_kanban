import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'

export default function ResetPasswordPage({
  params,
}: {
  params: { token: string }
}) {
  return (
    <div className="rounded-lg bg-white px-8 py-10 shadow">
      <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">
        Đặt lại mật khẩu
      </h2>
      <ResetPasswordForm token={params.token} />
    </div>
  )
}
