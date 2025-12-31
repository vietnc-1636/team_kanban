import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
    } & DefaultSession['user']
  }

  interface User {
    id: string
    email: string
    name?: string | null
  }

  interface JWT {
    id: string
  }
}

export interface AuthUser {
  id: string
  email: string
  displayName?: string | null
}
