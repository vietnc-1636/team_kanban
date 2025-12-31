import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'your-secret-key'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return NextResponse.json({ error: 'Email là bắt buộc' }, { status: 400 })
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email },
    })

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({
        message: 'Nếu email tồn tại, link khôi phục đã được gửi',
      })
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      {
        expiresIn: '1h',
      }
    )

    // TODO: Send email with reset link
    // For now, just log the reset URL (would use Nodemailer in production)
    const resetUrl = `${process.env.NEXTAUTH_URL}/reset-password/${resetToken}`
    console.log('Password reset URL:', resetUrl)

    // In production, send email here:
    // await sendEmail({
    //   to: email,
    //   subject: 'Khôi phục mật khẩu - Team Kanban',
    //   html: `Click here to reset your password: ${resetUrl}`
    // })

    return NextResponse.json({
      message: 'Nếu email tồn tại, link khôi phục đã được gửi',
    })
  } catch (error) {
    console.error('Error in forgot-password:', error)
    return NextResponse.json(
      { error: 'Đã xảy ra lỗi khi xử lý yêu cầu' },
      { status: 500 }
    )
  }
}
