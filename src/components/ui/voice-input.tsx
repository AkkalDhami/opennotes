"use client"

import {
  useRef,
  useState,
  useCallback,
  useImperativeHandle,
  forwardRef,
} from "react"
import { cn } from "@/lib/utils"
import { useSpeechRecognition } from "@/hooks/use-speech-recognition"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { HugeiconsIcon } from "@hugeicons/react"
import { Mic01Icon, Mic02Icon } from "@hugeicons/core-free-icons"

interface VoiceInputProps {
  type?: "text" | "textarea" | "url" | "email"
  placeholder?: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
  id?: string
  rows?: number
  "aria-invalid"?: boolean
  onBlur?: () => void
  label?: string
}

export const VoiceInput = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  VoiceInputProps
>(
  (
    {
      type = "text",
      placeholder,
      value,
      onChange,
      disabled = false,
      className,
      id,
      rows,
      "aria-invalid": ariaInvalid,
      onBlur: onBlurProp,
      ...restProps
    },
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
    const wrapperRef = useRef<HTMLDivElement>(null)

    const {
      startListening,
      stopListening,
      isListening: recognitionListening,
    } = useSpeechRecognition({
      continuous: false,
      interimResults: true,
      onResult: (transcript, isFinal) => {
        if (isFinal) {
          onChange(transcript)
        }
      },
      onStart: () => setIsListening(true),
      onEnd: () => setIsListening(false),
    })

    const combinedRef = useCallback(
      (node: HTMLInputElement | HTMLTextAreaElement | null) => {
        inputRef.current = node
        if (typeof ref === "function") {
          ref(node)
        } else if (ref && typeof ref === "object") {
          ref.current = node
        }
      },
      [ref]
    )

    useImperativeHandle(
      ref,
      () => inputRef.current as HTMLInputElement | HTMLTextAreaElement,
      []
    )

    const handleFocus = () => setIsFocused(true)
    const handleBlur = () => {
      setIsFocused(false)
      onBlurProp?.()
      if (isListening || recognitionListening) {
        stopListening()
      }
    }

    const handleVoiceClick = (e: React.MouseEvent) => {
      e.preventDefault()
      e.stopPropagation()
      if (isListening || recognitionListening) {
        stopListening()
      } else {
        inputRef.current?.focus()
        startListening()
      }
    }

    const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      onChange(e.target.value)
    }

    const showMicIcon = isFocused

    const isTextarea = type === "textarea"
    const inputType = type === "url" || type === "email" ? type : "text"

    return (
      <div ref={wrapperRef} className={cn("relative w-full", className)}>
        {isTextarea ? (
          <Textarea
            ref={combinedRef}
            id={id}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            rows={rows}
            aria-invalid={ariaInvalid}
            className={cn(
              "resize-none pr-10",
              disabled && "cursor-not-allowed opacity-50"
            )}
            {...restProps}
          />
        ) : (
          <Input
            ref={combinedRef}
            id={id}
            type={inputType}
            placeholder={placeholder}
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            disabled={disabled}
            aria-invalid={ariaInvalid}
            className={cn("pr-10", disabled && "cursor-not-allowed opacity-50")}
            {...restProps}
          />
        )}
        {showMicIcon && (
          <button
            type="button"
            onClick={handleVoiceClick}
            onMouseDown={(e) => e.preventDefault()}
            className={cn(
              "absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors",
              "hover:text-foreground",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              disabled && "cursor-not-allowed opacity-50",
              (isListening || recognitionListening) && "text-primary"
            )}
            aria-label={
              isListening || recognitionListening
                ? "Stop voice input"
                : "Start voice input"
            }
            aria-pressed={isListening || recognitionListening}
            disabled={disabled}
          >
            {isListening || recognitionListening ? (
              <HugeiconsIcon
                icon={Mic02Icon}
                className="h-4 w-4"
                strokeWidth={2.5}
              />
            ) : (
              <HugeiconsIcon
                icon={Mic01Icon}
                className="h-4 w-4"
                strokeWidth={2.5}
              />
            )}
          </button>
        )}
        {(isListening || recognitionListening) && (
          <div className="absolute right-0 bottom-full mb-2 animate-pulse rounded bg-muted px-2 py-1 text-xs shadow-lg">
            Listening...
          </div>
        )}
      </div>
    )
  }
)

VoiceInput.displayName = "VoiceInput"
