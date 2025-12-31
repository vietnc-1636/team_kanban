'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FormError, FormSuccess } from '@/components/ui/Form'

export function ForgotPasswordForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Đã xảy ra lỗi')
        setIsLoading(false)
        return
      }

      setSuccess(
        'Email khôi phục mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư của bạn.'
      )
      setEmail('')
      setIsLoading(false)
    } catch (err) {
      setError('Đã xảy ra lỗi. Vui lòng thử lại.')
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      <div className="text-sm text-gray-600">
        Nhập email của bạn và chúng tôi sẽ gửi link để đặt lại mật khẩu.
      </div>

      <div className="space-y-4 rounded-md shadow-sm">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          placeholder="your@email.com"
        />
      </div>

      {error && <FormError error={error} />}
      {success && <FormSuccess message={success} />}

      <Button
        type="submit"
        variant="primary"
        className="w-full"
        isLoading={isLoading}
      >
        Gửi email khôi phục
      </Button>

      <div className="text-center text-sm">
        <Link
          href="/login"
          className="font-medium text-blue-600 hover:text-blue-500"
        >
          Quay lại đăng nhập
        </Link>
      </div>
    </form>
  )
}
