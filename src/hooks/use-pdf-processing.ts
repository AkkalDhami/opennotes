"use client"

import { useEffect, useState, useCallback, useRef } from "react"

interface ProcessingStatus {
  processingStatus: "PROCESSING" | "READY" | "FAILED"
  pageCount: number | null
  status: string
}

export function usePdfProcessing(noteId: string | null, enabled = true) {
  const [status, setStatus] = useState<ProcessingStatus | null>(null)
  const [isPolling, setIsPolling] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mountedRef = useRef(true)

  const poll = useCallback(async () => {
    if (!noteId || !enabled || !mountedRef.current) return

    try {
      const response = await fetch(`/api/notes/${noteId}/processing-status`)
      const data = await response.json()

      if (!mountedRef.current) return

      if (data.success) {
        setStatus(data.data)
        setIsPolling(data.data.processingStatus === "PROCESSING")
      } else {
        setError(data.message || "Failed to check status")
        setIsPolling(false)
      }
    } catch {
      if (!mountedRef.current) return
      setError("Failed to check processing status")
      setIsPolling(false)
    }
  }, [noteId, enabled])

  useEffect(() => {
    mountedRef.current = true
    if (!noteId || !enabled) return

    const timeoutId = setTimeout(() => {
      if (mountedRef.current) poll()
    }, 0)

    const interval = setInterval(poll, 3000)

    return () => {
      mountedRef.current = false
      clearTimeout(timeoutId)
      clearInterval(interval)
    }
  }, [poll, enabled, noteId])

  return { status, isPolling, error, refetch: poll }
}
