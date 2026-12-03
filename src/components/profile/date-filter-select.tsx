"use client"

import { HugeiconsIcon } from "@hugeicons/react"
import { Calendar04Icon } from "@hugeicons/core-free-icons"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { SelectRootChangeEventDetails } from "@base-ui/react/select"
import type { ActivityDateFilter } from "@/lib/user/get-user-activity"
import { cn } from "cn"

interface DateFilterSelectProps {
  value: ActivityDateFilter | null
  onChange: (
    value: ActivityDateFilter | null,
    eventDetails: SelectRootChangeEventDetails
  ) => void
  className?: string
}

const DATE_FILTER_OPTIONS: {
  value: ActivityDateFilter
  label: string
  icon: typeof Calendar04Icon
}[] = [
  { value: "all", label: "All time", icon: Calendar04Icon },
  { value: "year", label: "This year", icon: Calendar04Icon },
  { value: "month", label: "This month", icon: Calendar04Icon },
  { value: "day", label: "Today", icon: Calendar04Icon },
]

export function DateFilterSelect({
  value,
  onChange,
  className,
}: DateFilterSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-40 sm:w-45">
        <SelectValue placeholder="All time" />
      </SelectTrigger>
      <SelectContent className={cn("w-45", className)}>
        {DATE_FILTER_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <div className="flex items-center gap-2">
              <HugeiconsIcon
                icon={option.icon}
                size={14}
                color="currentColor"
                strokeWidth={2}
                className="size-4"
              />
              {option.label}
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
