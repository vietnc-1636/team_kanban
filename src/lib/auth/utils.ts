import { auth, signIn, signOut } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hash } from 'bcryptjs'

/**
 * Get the current authenticated user
 */
export async function getCurrentUser() {
  const session = await auth()
  return session?.user
}

/**
 * Check if user is authenticated
 */
export async function isAuthenticated() {
  const session = await auth()
  return !!session
}

/**
 * Get user by ID with full details
 */
export async function getUserById(userId: string) {
  return await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      displayName: true,
      createdAt: true,
    },
  })
}

/**
 * Create new user
 */
export async function createUser(data: {
  email: string
  password: string
  displayName?: string
}) {
  const passwordHash = await hash(data.password, 10)

  return await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      displayName: data.displayName,
    },
    select: {
      id: true,
      email: true,
      displayName: true,
      createdAt: true,
    },
  })
}

/**
 * Sign in helper
 */
export { signIn, signOut }
