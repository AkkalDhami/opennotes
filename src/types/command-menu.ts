export interface CommandMenuNote {
  id: string
  slug: string
  title: string
  subject: string
  educationLevel: string | null
  course: string | null
  grade: string | null
  topic: string | null
  contributorName: string
  contributorUsername: string
}

export interface CommandMenuSubject {
  id: string
  name: string
  noteCount: number
}

export interface CommandMenuContributor {
  username: string
  name: string
  avatarUrl: string | null
  publishedNotes: number
}

export interface CommandMenuCollection {
  slug: string
  name: string
  description: string | null
  noteCount: number
  creatorName: string | null
}

export interface CommandMenuData {
  notes: CommandMenuNote[]
  subjects: CommandMenuSubject[]
  contributors: CommandMenuContributor[]
  collections: CommandMenuCollection[]
}
