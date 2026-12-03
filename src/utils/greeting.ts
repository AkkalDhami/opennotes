export function getGreeting(name: string): string {
  const firstName = extractFirstName(name)
  const hour = new Date().getHours()

  const greeting =
    hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening"

  return `${greeting}, ${firstName}`
}

export function extractFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there"
}
