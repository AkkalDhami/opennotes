function cleanHeaderValue(value: string | null): string | null {
  if (!value) return null

  const trimmed = value.trim()
  if (!trimmed) return null

  let decoded: string
  try {
    decoded = decodeURIComponent(trimmed)
  } catch {
    decoded = trimmed
  }

  const clean = decoded.replace(/[\u0000-\u001f\u007f]/g, "").trim()
  return clean ? clean.slice(0, 100) : null
}

function getCountryName(value: string | null): string | null {
  const countryCode = value?.trim().toUpperCase()
  if (!countryCode || !/^[A-Z]{2}$/.test(countryCode) || countryCode === "XX") {
    return null
  }

  const countryName = new Intl.DisplayNames(["en"], {
    type: "region",
  }).of(countryCode)

  return countryName && countryName !== countryCode ? countryName : null
}

/** Uses Vercel's IP-derived request headers without sending IPs to a lookup API. */
export function getApproximateIpLocation(headers: Headers): string | null {
  if (process.env.VERCEL !== "1") return null

  const city = cleanHeaderValue(headers.get("x-vercel-ip-city"))
  const country = getCountryName(headers.get("x-vercel-ip-country"))
  const parts = [city, country].filter((part): part is string => Boolean(part))

  return parts.length > 0 ? `${parts.join(", ")} (approx.)` : null
}
