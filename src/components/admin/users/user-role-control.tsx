"use client"

import { useTransition } from "react"
import toast from "react-hot-toast"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { updateAdminUserRole } from "@/lib/admin/user-actions"
import type { UserRole } from "@/lib/admin/users"

function isUserRole(value: string | null): value is UserRole {
  return value === "USER" || value === "MODERATOR" || value === "ADMIN"
}

const ROLE_LABELS: Record<UserRole, string> = {
  USER: "User",
  MODERATOR: "Moderator",
  ADMIN: "Admin",
}

export function UserRoleControl({
  userId,
  role,
}: {
  userId: string
  role: UserRole
}) {
  const [isPending, startTransition] = useTransition()

  function changeRole(value: string | null) {
    if (!isUserRole(value)) return
    const nextRole = value
    if (!nextRole || nextRole === role || isPending) return

    startTransition(async () => {
      try {
        const result = await updateAdminUserRole({ userId, role: nextRole })
        if (result.success) {
          toast.success(result.message)
        } else {
          toast.error(result.error)
        }
      } catch (error) {
        console.error("[admin-users] failed to update user role", error)
        toast.error("Couldn't update the user's role. Try again.")
      }
    })
  }

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium" id="user-role-label">
        Platform role
      </label>
      <Select value={role} onValueChange={changeRole} disabled={isPending}>
        <SelectTrigger
          aria-labelledby="user-role-label"
          className="w-full sm:w-44"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(ROLE_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        {isPending ? "Saving role…" : "Changes take effect immediately."}
      </p>
    </div>
  )
}
