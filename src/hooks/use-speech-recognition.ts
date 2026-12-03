"use client"

import { useCallback, useRef, useState } from "react"

export interface SpeechRecognitionOptions {
  lang?: string
  continuous?: boolean
  interimResults?: boolean
  onResult?: (transcript: string, isFinal: boolean) => void
  onError?: (error: string) => void
  onStart?: () => void
  onEnd?: () => void
}

export interface SpeechRecognitionState {
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: string | null
  browserSupported: boolean
}

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionResultList {
  length: number
  item(index: number): SpeechRecognitionResult
  [index: number]: SpeechRecognitionResult
}

interface SpeechRecognitionResult {
  length: number
  isFinal: boolean
  item(index: number): SpeechRecognitionAlternative
  [index: number]: SpeechRecognitionAlternative
}

interface SpeechRecognitionAlternative {
  transcript: string
  confidence: number
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string
  message: string
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: (event: SpeechRecognitionEvent) => void
  onerror: (event: SpeechRecognitionErrorEvent) => void
  onstart: () => void
  onend: () => void
}

const getSpeechRecognitionConstructor = (): (new () => SpeechRecognitionInstance) | null => {
  if (typeof window === "undefined") return null
  // @ts-expect-error - SpeechRecognition is not in standard lib
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  return SR as (new () => SpeechRecognitionInstance) | null
}

export function useSpeechRecognition(
  options: SpeechRecognitionOptions = {}
): SpeechRecognitionState & {
  startListening: () => void
  stopListening: () => void
  resetTranscript: () => void
} {
  const {
    lang = "en-US",
    continuous = true,
    interimResults = true,
    onResult,
    onError,
    onStart,
    onEnd,
  } = options

  const [state, setState] = useState<SpeechRecognitionState>(() => ({
    isListening: false,
    transcript: "",
    interimTranscript: "",
    error: null,
    browserSupported: Boolean(getSpeechRecognitionConstructor()),
  }))

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null)
  const isInitializedRef = useRef(false)

  const initializeRecognition = useCallback(() => {
    const Constructor = getSpeechRecognitionConstructor()
    if (!Constructor || isInitializedRef.current) return

    const recognition: SpeechRecognitionInstance = new Constructor()
    recognition.continuous = continuous
    recognition.interimResults = interimResults
    recognition.lang = lang

    recognition.onstart = () => {
      setState((prev) => ({ ...prev, isListening: true, error: null }))
      onStart?.()
    }

    recognition.onend = () => {
      setState((prev) => ({ ...prev, isListening: false }))
      onEnd?.()
    }

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      const errorMessage = event.error
      setState((prev) => ({ ...prev, error: errorMessage, isListening: false }))
      onError?.(errorMessage)
    }

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = ""
      let interimTranscript = ""

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result[0].transcript

        if (result.isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      setState((prevState) => ({
        ...prevState,
        transcript: prevState.transcript + finalTranscript,
        interimTranscript,
      }))

      if (finalTranscript) {
        onResult?.(finalTranscript, true)
      }
      if (interimTranscript) {
        onResult?.(interimTranscript, false)
      }
    }

    recognitionRef.current = recognition
    isInitializedRef.current = true
  }, [continuous, interimResults, lang, onResult, onError, onStart, onEnd])

  const startListening = useCallback(() => {
    if (!state.browserSupported) {
      setState((prev) => ({ ...prev, error: "Speech recognition not supported in this browser" }))
      return
    }

    if (!recognitionRef.current) {
      initializeRecognition()
    }

    try {
      recognitionRef.current?.start()
    } catch {
      setState((prev) => ({
        ...prev,
        error: "Failed to start speech recognition",
        isListening: false,
      }))
    }
  }, [initializeRecognition, state.browserSupported])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
  }, [])

  const resetTranscript = useCallback(() => {
    setState((prev) => ({ ...prev, transcript: "", interimTranscript: "" }))
  }, [])

  return {
    ...state,
    startListening,
    stopListening,
    resetTranscript,
  }
}