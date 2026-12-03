import { AuthBrandPanel } from "@/components/auth/auth-brand-pannel"
import { GoogleAndGitHubSignin } from "@/components/auth/google-github-signin"
import { Container } from "@/components/ui/container"
import { Metadata } from "next"

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your account",
}

export default function Page() {
  return (
    <main className="min-h-screen w-full px-4">
      <Container className="relative grid min-h-screen w-full divide-x divide-border/30 lg:grid-cols-[1.1fr_1fr]">
        <AuthBrandPanel />
        <GoogleAndGitHubSignin />
      </Container>
    </main>
  )
}
