export const ACTIVITY_YEARS = [2026, 2027] as const

export type ActivityYear = (typeof ACTIVITY_YEARS)[number]

export const DEFAULT_ACTIVITY_YEAR: ActivityYear = 2027

export function parseActivityYear(
  value: string | string[] | undefined
): ActivityYear {
  const parsed = Number(Array.isArray(value) ? value[0] : value)

  return ACTIVITY_YEARS.find((year) => year === parsed) ?? DEFAULT_ACTIVITY_YEAR
}
