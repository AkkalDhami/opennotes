"use client"

import {
  signOut,
  SessionProvider as NextSessionProvider,
} from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { ACCESS_TOKEN_REFRESH_LEEWAY_SECONDS } from "@/constants/auth.constants"
import { refreshSession } from "@/lib/auth/session-actions"

const REFRESH_LEEWAY_MS = ACCESS_TOKEN_REFRESH_LEEWAY_SECONDS * 1000
const RETRY_DELAY_MS = 30_000

export function SessionProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextSessionProvider>
      {children}
      <SessionRefresher />
    </NextSessionProvider>
  )
}

function SessionRefresher() {
  const router = useRouter()

  useEffect(() => {
    let cancelled = false
    let stopped = false
    let refreshing = false
    let timeout: ReturnType<typeof setTimeout> | null = null

    function schedule(delay: number | null) {
      if (cancelled || stopped || delay === null) return

      if (timeout) clearTimeout(timeout)
      timeout = setTimeout(() => {
        void refresh()
      }, delay)
    }

    async function refresh() {
      if (cancelled || stopped || refreshing) return
      refreshing = true

      if (timeout) {
        clearTimeout(timeout)
        timeout = null
      }

      try {
        const result = await refreshSession()

        if (cancelled) return

        if (result.status === "anonymous") {
          stopped = true
          return
        }

        if (result.status === "invalid") {
          stopped = true
          await signOut({ redirect: false }).catch(() => undefined)
          if (!cancelled) router.refresh()
          return
        }

        if (result.status === "error") {
          schedule(RETRY_DELAY_MS)
          return
        }

        if (!result.canRefresh) {
          stopped = true
          return
        }

        if (!Number.isFinite(result.expiresAt)) {
          schedule(RETRY_DELAY_MS)
          return
        }

        schedule(Math.max(result.expiresAt - Date.now() - REFRESH_LEEWAY_MS, 0))
      } catch {
        if (!cancelled) schedule(RETRY_DELAY_MS)
      } finally {
        refreshing = false
      }
    }

    function handleFocus() {
      void refresh()
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void refresh()
      }
    }

    void refresh()
    window.addEventListener("focus", handleFocus)
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      cancelled = true
      if (timeout) clearTimeout(timeout)
      window.removeEventListener("focus", handleFocus)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [router])

  return null
}
