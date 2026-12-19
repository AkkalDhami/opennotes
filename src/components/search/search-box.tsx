"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import type { ReactNode } from "react"
import { useRouter } from "next/navigation"
import type { Route } from "next"

import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import {
  Bookmark01Icon,
  BookOpen01Icon,
  BookOpen02Icon,
  ContrastIcon,
  DashboardSquare02Icon,
  File01Icon,
  FileStarIcon,
  Flag02Icon,
  Folder01Icon,
  GithubIcon,
  HeartIcon,
  Home03Icon,
  Login01Icon,
  Search01Icon,
  Settings02Icon,
  Shield01Icon,
  Upload01Icon,
  UserCircleIcon,
  UserCog,
  UserGroup03Icon,
  UserGroupIcon,
  UserIcon,
} from "@hugeicons/core-free-icons"

import { useSearchSuggestions } from "@/hooks/use-search-suggestions"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { FontSelector } from "@/components/settings/font-selector"
import {
  ThemeSelector,
  DarkModeVariantSelector,
} from "@/components/settings/theme-selector"
import { useAppearanceStore } from "@/hooks/use-appearance-store"
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import type { NoteSuggestion } from "@/lib/search/search-types"
import { CREATOR_NAME, CREATOR_URL, OPENNOTES_GITHUB_URL } from "@/lib/seo"
import type { CommandMenuData, CommandMenuNote } from "@/types/command-menu"
import { cn } from "@/lib/utils"
import { formatCompactNumber, formatNoteMeta } from "@/utils/format"
import { getEducationNames, getSubjectName } from "@/utils/get-edu-name"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { VerifiedUserAvatar } from "@/components/shared/verified-user-avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { ADMIN_USERNAME } from "@/constants/app.constants"

// Extend next-auth session type to include username
declare module "next-auth" {
  interface Session {
    user: {
      name?: string | null
      email?: string | null
      image?: string | null
      username?: string | null
    }
  }
}

// Keep server-only search configuration out of the client bundle.
const MAX_QUERY_LENGTH = 200
const MIN_SUGGEST_LENGTH = 2

const EMPTY_MENU_DATA: CommandMenuData = {
  notes: [],
  subjects: [],
  contributors: [],
  collections: [],
}

export type SearchBoxScope = "public" | "user" | "admin"

interface CommandLink {
  href: string
  label: string
  icon: IconSvgElement
}

const PUBLIC_LINKS = [
  { href: "/", label: "Home", icon: Home03Icon },
  { href: "/notes", label: "Browse Notes", icon: BookOpen02Icon },
  { href: "/collections", label: "Collections", icon: Folder01Icon },
  { href: "/contributors", label: "Contributors", icon: UserGroupIcon },
  { href: "/community", label: "Community Guidelines", icon: UserGroup03Icon },
  { href: "/contribution", label: "Share Your Notes", icon: Upload01Icon },
  { href: "/guidelines", label: "Contributor Guidelines", icon: Shield01Icon },
  { href: "/support", label: "Support", icon: BookOpen01Icon },
] satisfies CommandLink[]

const USER_LINKS = [
  {
    href: "/profile/dashboard",
    label: "Dashboard",
    icon: DashboardSquare02Icon,
  },
  { href: "/profile/notes", label: "My Notes", icon: File01Icon },
  { href: "/profile/saved-notes", label: "Saved Notes", icon: HeartIcon },
  {
    href: "/profile/browse-notes",
    label: "Browse Notes",
    icon: BookOpen02Icon,
  },
  { href: "/profile/collections", label: "My Collections", icon: Folder01Icon },
  {
    href: "/profile/saved-collections",
    label: "Saved Collections",
    icon: Bookmark01Icon,
  },
  {
    href: "/profile/contributions",
    label: "My Contributions",
    icon: FileStarIcon,
  },
  { href: "/profile/contribute", label: "Contribute", icon: Upload01Icon },
  { href: "/profile/settings", label: "Settings", icon: Settings02Icon },
] satisfies CommandLink[]

const ADMIN_LINKS = [
  {
    href: "/admin/dashboard",
    label: "Admin Dashboard",
    icon: DashboardSquare02Icon,
  },
  { href: "/admin/notes", label: "All Notes", icon: File01Icon },
  {
    href: "/admin/contributions",
    label: "Contributions",
    icon: FileStarIcon,
  },
  { href: "/admin/users", label: "Users", icon: UserGroupIcon },
  { href: "/admin/contributors", label: "Contributors", icon: UserGroup03Icon },
  { href: "/admin/reports", label: "Reports", icon: Flag02Icon },
  { href: "/admin/settings", label: "Admin Settings", icon: Settings02Icon },
  { href: "/profile/dashboard", label: "User Dashboard", icon: UserIcon },
] satisfies CommandLink[]

function getScopeLinks(scope: SearchBoxScope): CommandLink[] {
  if (scope === "public") return PUBLIC_LINKS

  const contextualLinks = scope === "admin" ? ADMIN_LINKS : USER_LINKS
  const exploreHrefs = new Set([
    ...(scope === "user" ? [] : ["/notes"]),
    "/collections",
    "/contributors",
    "/community",
  ])

  return [
    ...contextualLinks,
    ...PUBLIC_LINKS.filter(
      (link) => link.href === "/" || exploreHrefs.has(link.href)
    ),
  ]
}

function formatCount(value: number, singular: string): string {
  return `${formatCompactNumber(value)} ${value === 1 ? singular : `${singular}s`}`
}

function getSuggestionLabel(suggestion: NoteSuggestion): string {
  if (suggestion.kind === "subject") {
    return getSubjectName(suggestion.label) ?? suggestion.label
  }

  if (suggestion.kind === "title") return suggestion.label

  return suggestion.label
    .replace(/-/g, " ")
    .replace(/\b\w/g, (character) => character?.toUpperCase())
}

const SUGGESTION_KIND_LABEL: Record<NoteSuggestion["kind"], string> = {
  subject: "Subject",
  topic: "Topic",
  title: "Note",
}

interface SearchBoxOptions {
  action?: string
  params?: string
  initialQuery?: string
}

interface SearchBoxContextValue {
  openSearch: (options?: SearchBoxOptions) => void
}

const SearchBoxContext = createContext<SearchBoxContextValue | null>(null)

export function useSearchBox(): SearchBoxContextValue {
  const context = useContext(SearchBoxContext)
  if (!context) {
    throw new Error("useSearchBox must be used inside SearchBoxProvider")
  }
  return context
}

function NoteCommandItem({
  note,
  onSelect,
}: {
  note: CommandMenuNote
  onSelect: () => void
}) {
  const names = getEducationNames({
    subject: note.subject,
    educationLevel: note.educationLevel,
    course: note.course,
    grade: note.grade,
  })
  const meta = formatNoteMeta([
    names.educationLevel ?? note.educationLevel,
    names.course ?? note.course,
    names.grade ?? note.grade,
    names.subject ?? note.subject,
  ])

  return (
    <CommandItem
      value={`note:${note.id}`}
      keywords={[
        note.title,
        note.subject,
        note.topic ?? "",
        note.contributorName,
        note.contributorUsername,
        meta,
      ]}
      onSelect={onSelect}
      className="items-start gap-3 py-2.5"
    >
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <HugeiconsIcon
          icon={BookOpen02Icon}
          size={17}
          strokeWidth={2}
          aria-hidden="true"
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{note.title}</span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
          {meta || note.topic || "Published note"}
        </span>
      </span>
    </CommandItem>
  )
}

/** One global command palette and one shortcut listener for every entry point. */
export function SearchBoxProvider({
  children,
  scope = "public",
}: {
  children: ReactNode
  scope?: SearchBoxScope
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [destination, setDestination] = useState<SearchBoxOptions>({})
  const [query, setQuery] = useState("")
  const [selectedValue, setSelectedValue] = useState("")
  const [menuData, setMenuData] = useState<CommandMenuData>(EMPTY_MENU_DATA)
  const [isMenuLoading, setIsMenuLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const shouldRestoreFocusRef = useRef(false)
  const menuRequestRef = useRef<Promise<void> | null>(null)

  const loadMenuData = useCallback(() => {
    if (menuRequestRef.current) return menuRequestRef.current

    setIsMenuLoading(true)

    const request = (async () => {
      let loaded = false

      try {
        const response = await fetch("/api/search/menu")
        if (!response.ok) return

        const payload = (await response.json()) as {
          success?: boolean
          data?: CommandMenuData
          isAuthenticated?: boolean
        }

        if (payload.success && payload.data) {
          setMenuData(payload.data)
          if (typeof payload.isAuthenticated === "boolean") {
            setIsAuthenticated(payload.isAuthenticated)
          }
          loaded = true
        }
      } catch {
        // The palette remains useful with quick links and live suggestions.
      } finally {
        setIsMenuLoading(false)
        if (!loaded) menuRequestRef.current = null
      }
    })()

    menuRequestRef.current = request
    return request
  }, [])

  const closeSearch = useCallback(() => {
    setOpen(false)
    setQuery("")
    setSelectedValue("")
  }, [])

  const openSearch = useCallback(
    (options: SearchBoxOptions = {}) => {
      // Ctrl/Cmd+K from the notes page should keep the user's active filters.
      // Other pages open a fresh search without pulling useSearchParams into the
      // root of the App Router (which would force a Suspense boundary).
      if (!options.action && window.location.pathname === "/notes") {
        const params = new URLSearchParams(window.location.search)
        options = {
          action: "/notes",
          params: params.toString(),
          initialQuery: params.get("q") ?? "",
        }
      }

      const activeElement = document.activeElement
      returnFocusRef.current =
        activeElement instanceof HTMLElement && activeElement !== document.body
          ? activeElement
          : null
      shouldRestoreFocusRef.current = true

      setDestination(options)
      setQuery(options.initialQuery ?? "")
      setSelectedValue(options.initialQuery?.trim() ? "search-all" : "")
      setOpen(true)
      void loadMenuData()
    },
    [loadMenuData]
  )

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (
        event?.key?.toLowerCase() !== "k" ||
        (!event.metaKey && !event.ctrlKey) ||
        event.altKey ||
        event.repeat ||
        event.isComposing
      ) {
        return
      }

      event.preventDefault()
      if (open) {
        closeSearch()
      } else {
        openSearch()
      }
    }

    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [closeSearch, open, openSearch])

  const navigate = useCallback(
    (href: string) => {
      // Navigation owns focus after selection; only dismissals restore it.
      shouldRestoreFocusRef.current = false
      router.push(href as Route, { scroll: false })
      setOpen(false)
    },
    [router]
  )

  const openExternalLink = useCallback(
    (href: string) => {
      window.open(href, "_blank", "noopener,noreferrer")
      closeSearch()
    },
    [closeSearch]
  )

  const submit = useCallback(
    (value: string, suggestion?: NoteSuggestion) => {
      if (suggestion?.kind === "title" && suggestion.slug) {
        const detailPath = scope === "user" ? "/profile/browse-notes" : "/notes"
        navigate(`${detailPath}/${encodeURIComponent(suggestion.slug)}`)
        return
      }

      const trimmed = value.trim().slice(0, MAX_QUERY_LENGTH)
      const action = destination.action ?? "/notes"
      const params = new URLSearchParams(destination.params ?? "")
      params.delete("page")

      if (trimmed) {
        params.set("q", trimmed)
      } else {
        params.delete("q")
      }

      const queryString = params.toString()
      navigate(queryString ? `${action}?${queryString}` : action)
    },
    [destination, navigate, scope]
  )

  const { suggestions, isLoading } = useSearchSuggestions(query, {
    enabled: open,
  })
  const showAutocomplete = query.trim().length >= MIN_SUGGEST_LENGTH
  const links = useMemo(() => getScopeLinks(scope), [scope])
  const trimmedQuery = query.trim()

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setOpen(true)
    else closeSearch()
  }

  function handleQueryChange(value: string) {
    setQuery(value)
    setSelectedValue(value.trim() ? "search-all" : "")
  }

  const contextValue = useMemo(() => ({ openSearch }), [openSearch])

  return (
    <SearchBoxContext.Provider value={contextValue}>
      {children}

      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Search OpenNotes"
        description="Search published notes or jump to a page, subject, contributor, or collection."
        className="top-[12%] w-[calc(100%-1rem)] max-w-none translate-y-0 overflow-hidden p-0 sm:max-w-2xl"
        contentProps={{
          finalFocus: () =>
            shouldRestoreFocusRef.current && returnFocusRef.current?.isConnected
              ? returnFocusRef.current
              : false,
        }}
      >
        <Command
          value={selectedValue}
          onValueChange={setSelectedValue}
          className="bg-popover p-0"
          label="Search and navigation"
        >
          <CommandInput
            autoFocus
            value={query}
            onValueChange={handleQueryChange}
            inputMode="search"
            maxLength={MAX_QUERY_LENGTH}
            placeholder="Search notes or jump to a page..."
            aria-label="Search notes and commands"
            wrapperClassName="px-4 pt-1"
            inputGroupClassName="h-14! rounded-none! border-x-0! border-t-0! border-b! border-border/60! bg-transparent! shadow-none! ring-0! focus-within:ring-0! dark:bg-transparent!"
            className="h-full min-w-0 flex-1 bg-transparent px-0 text-base outline-none sm:text-lg"
          />

          <CommandList className="max-h-[min(62vh,34rem)] min-h-80 p-2">
            {trimmedQuery && (
              <CommandGroup heading="Search">
                <CommandItem
                  value="search-all"
                  forceMount
                  onSelect={() => submit(query)}
                  className="gap-3"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <HugeiconsIcon
                      icon={Search01Icon}
                      size={17}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    Search all notes for “{trimmedQuery}”
                  </span>
                  <CommandShortcut className="tracking-normal">
                    ↵
                  </CommandShortcut>
                </CommandItem>
              </CommandGroup>
            )}

            {showAutocomplete && (
              <CommandGroup heading="Suggestions">
                {isLoading ? (
                  <div
                    role="status"
                    className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground"
                  >
                    Searching…
                  </div>
                ) : (
                  suggestions.map((suggestion) => (
                    <CommandItem
                      key={`${suggestion.kind}:${suggestion.slug ?? suggestion.label}`}
                      value={`suggestion:${suggestion.kind}:${suggestion.slug ?? suggestion.label}`}
                      keywords={[
                        suggestion.label,
                        getSuggestionLabel(suggestion),
                      ]}
                      onSelect={() =>
                        submit(getSuggestionLabel(suggestion), suggestion)
                      }
                      className="gap-3"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <HugeiconsIcon
                          icon={
                            suggestion.kind === "title"
                              ? BookOpen02Icon
                              : suggestion.kind === "subject"
                                ? BookOpen01Icon
                                : File01Icon
                          }
                          size={17}
                          strokeWidth={2}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {getSuggestionLabel(suggestion)}
                      </span>
                      <CommandShortcut className="tracking-normal">
                        {SUGGESTION_KIND_LABEL[suggestion.kind]}
                      </CommandShortcut>
                    </CommandItem>
                  ))
                )}
              </CommandGroup>
            )}

            <CommandGroup heading="Creator">
              <CommandItem
                key={ADMIN_USERNAME}
                value={`link:${ADMIN_USERNAME}`}
                keywords={[ADMIN_USERNAME, "dhami akkal", "admin", "creator"]}
                onSelect={() => navigate(`/contributors/${ADMIN_USERNAME}`)}
                className="gap-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <HugeiconsIcon
                    icon={UserCog}
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="truncate">Admin Profile</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    View the profile of the OpenNotes admin and creator
                  </span>
                </span>
                <CommandShortcut className="tracking-normal">
                  Admin
                </CommandShortcut>
              </CommandItem>
              <CommandItem
                value="creator:info"
                keywords={[
                  "creator",
                  "about",
                  "portfolio",
                  "developer",
                  CREATOR_NAME,
                ]}
                onSelect={() => openExternalLink(CREATOR_URL)}
                className="gap-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <HugeiconsIcon
                    icon={UserCircleIcon}
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    About {CREATOR_NAME}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    Creator and developer of OpenNotes
                  </span>
                </span>
                <CommandShortcut className="tracking-normal">
                  Portfolio
                </CommandShortcut>
              </CommandItem>

              <CommandItem
                value="creator:github-repo"
                keywords={[
                  "github",
                  "repository",
                  "repo",
                  "source code",
                  "open source",
                  "contribute",
                ]}
                onSelect={() => openExternalLink(OPENNOTES_GITHUB_URL)}
                className="gap-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <HugeiconsIcon
                    icon={GithubIcon}
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    OpenNotes GitHub Repository
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    Source code, issues, and contributions
                  </span>
                </span>
                <CommandShortcut className="tracking-normal">
                  GitHub
                </CommandShortcut>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Quick links">
              {links.map(({ href, label, icon }) => (
                <CommandItem
                  key={href}
                  value={`link:${href}`}
                  keywords={[label, href]}
                  onSelect={() => navigate(href)}
                  className="gap-3"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <HugeiconsIcon
                      icon={icon}
                      size={17}
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="truncate">{label}</span>
                </CommandItem>
              ))}
            </CommandGroup>

            {scope === "public" && isAuthenticated === false && (
              <>
                <CommandSeparator />

                <CommandGroup heading="Account">
                  <CommandItem
                    value="account:login"
                    keywords={[
                      "login",
                      "log in",
                      "sign in",
                      "signin",
                      "sign up",
                      "register",
                      "create account",
                      "account",
                    ]}
                    onSelect={() => navigate("/signin")}
                    className="gap-3"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <HugeiconsIcon
                        icon={Login01Icon}
                        size={17}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">
                        Log in to OpenNotes
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        Save notes and share your contributions.
                      </span>
                    </span>
                    <CommandShortcut className="tracking-normal">
                      Login
                    </CommandShortcut>
                  </CommandItem>
                </CommandGroup>
              </>
            )}

            <CommandSeparator />

            {isMenuLoading ? (
              <div className="space-y-2 px-2 py-2">
                {Array.from({ length: 12 }).map((_, index) => (
                  <div
                    key={index}
                    role="status"
                    className="flex items-center gap-3"
                  >
                    <Skeleton className="size-8" />
                    <div className="flex-1 space-y-1">
                      <Skeleton className="h-3.5 w-full" />
                      <Skeleton className="h-2 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <>
                {menuData.notes.length > 0 && (
                  <CommandGroup heading="Trending notes">
                    {menuData.notes.map((note) => (
                      <NoteCommandItem
                        key={note.id}
                        note={note}
                        onSelect={() =>
                          navigate(
                            scope === "user"
                              ? `/profile/browse-notes/${note.slug}`
                              : `/notes/${note.slug}`
                          )
                        }
                      />
                    ))}
                  </CommandGroup>
                )}

                {menuData.subjects.length > 0 && (
                  <CommandGroup heading="Top subjects">
                    {menuData.subjects.map((subject) => (
                      <CommandItem
                        key={subject.id}
                        value={`subject:${subject.id}`}
                        keywords={[subject.name, subject.id]}
                        onSelect={() =>
                          navigate(
                            `/notes?subject=${encodeURIComponent(subject.id)}`
                          )
                        }
                        className="gap-3"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <HugeiconsIcon
                            icon={BookOpen01Icon}
                            size={17}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1 truncate">
                          {subject.name}
                        </span>
                        <CommandShortcut className="tracking-normal">
                          {formatCount(subject.noteCount, "note")}
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {menuData.contributors.length > 0 && (
                  <CommandGroup heading="Top contributors">
                    {menuData.contributors.map((contributor) => (
                      <CommandItem
                        key={contributor.username}
                        value={`contributor:${contributor.username}`}
                        keywords={[
                          contributor.name,
                          contributor.username,
                          `@${contributor.username}`,
                        ]}
                        onSelect={() =>
                          navigate(
                            `/contributors/${encodeURIComponent(contributor.username)}`
                          )
                        }
                        className="gap-3"
                      >
                        <VerifiedUserAvatar
                          displayName={contributor.name}
                          avatarUrl={contributor.avatarUrl}
                          size="sm"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">
                            {contributor.name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            @{contributor.username}
                          </span>
                        </span>
                        <CommandShortcut className="tracking-normal">
                          {formatCount(contributor.publishedNotes, "note")}
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}

                {menuData.collections.length > 0 && (
                  <CommandGroup heading="Study collections">
                    {menuData.collections.map((collection) => (
                      <CommandItem
                        key={collection.slug}
                        value={`collection:${collection.slug}`}
                        keywords={[
                          collection.name,
                          collection.description ?? "",
                          collection.creatorName ?? "",
                        ]}
                        onSelect={() =>
                          navigate(`/collections/${collection.slug}`)
                        }
                        className="items-start gap-3 py-2.5"
                      >
                        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                          <HugeiconsIcon
                            icon={Folder01Icon}
                            size={17}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium">
                            {collection.name}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {collection.creatorName
                              ? `By ${collection.creatorName}`
                              : "Community collection"}
                          </span>
                        </span>
                        <CommandShortcut className="mt-1 tracking-normal">
                          {formatCount(collection.noteCount, "note")}
                        </CommandShortcut>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </>
            )}

            <CommandSeparator />

            <CommandGroup heading="Get involved">
              <CommandItem
                value="cta:contribute"
                keywords={["share notes", "upload", "contribute", "community"]}
                onSelect={() =>
                  navigate(
                    scope === "admin"
                      ? "/admin/contributions"
                      : scope === "user"
                        ? "/profile/contribute"
                        : "/contribution"
                  )
                }
                className="gap-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <HugeiconsIcon
                    icon={Upload01Icon}
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {scope === "admin"
                      ? "Review Contributions"
                      : "Share Your Notes"}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {scope === "admin"
                      ? "Help keep the library useful and trustworthy."
                      : "Help another learner find what they need."}
                  </span>
                </span>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            <CommandGroup heading="Appearance">
              <ThemeToggle variant="command" />
              <DarkModeVariantSelector className="my-2 px-2" />
              <ThemeSelector variant="compact" className="my-1" />
              <CommandItem
                value="appearance:toggle-dark-variant"
                keywords={[
                  "dark",
                  "pure",
                  "black",
                  "oled",
                  "variant",
                  "mode",
                  "theme",
                ]}
                onSelect={() => {
                  const { setDarkModeVariant } = useAppearanceStore.getState()
                  const current = useAppearanceStore.getState().darkModeVariant

                  const updateVariant = () => {
                    setDarkModeVariant(
                      current === "normal" ? "pure-black" : "normal"
                    )
                  }

                  if (!document.startViewTransition) {
                    updateVariant()
                    return
                  }

                  document.startViewTransition(updateVariant)
                }}
                className="gap-3"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                  <HugeiconsIcon
                    icon={ContrastIcon}
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                </span>
                <span className="min-w-0 flex-1 truncate">
                  Toggle pure black mode
                </span>
                <CommandShortcut className="tracking-normal">b</CommandShortcut>
              </CommandItem>
              <FontSelector category="heading" variant="compact" />
              <FontSelector category="body" variant="compact" />
            </CommandGroup>
          </CommandList>

          <div className="flex items-center justify-between gap-3 border-t px-4 py-2 text-[11px] text-muted-foreground">
            <span>
              <Kbd>↑↓</Kbd> to navigate
            </span>
            <span>
              <Kbd>↵</Kbd> to open
            </span>
            <span>
              <Kbd>esc</Kbd> to close
            </span>
          </div>
        </Command>
      </CommandDialog>
    </SearchBoxContext.Provider>
  )
}

interface SearchBoxProps {
  className?: string
  compact?: boolean
}

export function SearchBox({ className, compact = false }: SearchBoxProps) {
  const { openSearch } = useSearchBox()

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => openSearch()}
      aria-label="Search notes and open command menu"
      aria-keyshortcuts="Control+K Meta+K"
      size={compact ? "icon" : "default"}
      title="Search and command menu (Ctrl/Cmd+K)"
      className={cn(
        "px-3 font-normal text-muted-foreground hover:text-foreground",
        "hover:bg-transparent dark:hover:bg-transparent",
        className
      )}
    >
      <HugeiconsIcon
        icon={Search01Icon}
        size={18}
        color="currentColor"
        strokeWidth={2}
        aria-hidden="true"
      />
      {!compact && (
        <>
          <span className="hidden sm:inline">Search or jump to…</span>
          <KbdGroup className="ml-2 hidden sm:inline">
            <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
          </KbdGroup>
        </>
      )}
    </Button>
  )
}

/** Backwards-compatible name used by the navbar. */
export function CommandMenu(props: SearchBoxProps) {
  return <SearchBox {...props} />
}
