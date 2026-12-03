export type SessionType = {
  userId: string
  sessionId: string
  refreshTokenHash: string
  userAgent: string
  ip: string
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
