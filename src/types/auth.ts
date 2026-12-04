export type SessionType = {
  userId: string
  sessionId: string
  refreshTokenHash: string
  userAgent: string
  ip: string
  location?: string | null
  createdAt: Date
  expiresAt: Date
}

export type UserType = {
  id: string
  name: string
  email: string
  username: string
  emailVerified: boolean
  avatar: string | null
  avatarId: string | null
  role: "ADMIN" | "MODERATOR" | "USER"
  createdAt?: Date
}
