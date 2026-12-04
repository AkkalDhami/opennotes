export function getOAuthEmailStatus(
  email: string,
  providerVerified: boolean,
  adminEmail: string
) {
  const normalizedEmail = email.trim().toLowerCase()
  const isAdminEmail = normalizedEmail === adminEmail.trim().toLowerCase()

  return {
    email: normalizedEmail,
    isAdminEmail,
    emailVerified: providerVerified || isAdminEmail,
  }
}
