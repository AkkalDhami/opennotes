export async function generateNoteQrDataUrl(url: string): Promise<string> {
  const QRCode = (await import("qrcode")).default
  return QRCode.toDataURL(url, {
    width: 1024,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  })
}

const FONT_STACK = `Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif`

function loadImage(
  src: string,
  crossOrigin = false
): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    // Required so the canvas isn't tainted (toDataURL would throw otherwise)
    if (crossOrigin) img.crossOrigin = "anonymous"
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`))
    img.src = src
  })
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    const testLine = line ? `${line} ${word}` : word
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = testLine
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawVerifiedBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
) {
  // White ring so the badge separates from the avatar
  ctx.beginPath()
  ctx.arc(cx, cy, r + 3, 0, Math.PI * 2)
  ctx.fillStyle = "#FFFFFF"
  ctx.fill()

  // Blue disc
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fillStyle = "#1D9BF0"
  ctx.fill()

  // Check mark
  ctx.beginPath()
  ctx.moveTo(cx - r * 0.42, cy + r * 0.02)
  ctx.lineTo(cx - r * 0.1, cy + r * 0.34)
  ctx.lineTo(cx + r * 0.45, cy - r * 0.3)
  ctx.strokeStyle = "#FFFFFF"
  ctx.lineWidth = r * 0.24
  ctx.lineCap = "round"
  ctx.lineJoin = "round"
  ctx.stroke()
}

export type QRContributor = {
  name: string
  username?: string
  avatar?: string
  verified?: boolean
}

/**
 * A QR code with a wrapped title, a subtitle line, and a right-aligned
 * contributor block (avatar, semibold name, @username, optional verified
 * badge) rendered beneath it, as a PNG data URL.
 * Browser-only — it rasterizes through a canvas.
 */
export async function generateQrWithCaptionDataUrl({
  url,
  title,
  subtitle,
  contributor,
}: {
  url: string
  title: string
  subtitle?: string | null
  contributor?: QRContributor | null
}): Promise<string> {
  const qrDataUrl = await generateNoteQrDataUrl(url)
  const qrImg = await loadImage(qrDataUrl)

  // Make sure the semibold weight is actually loaded before measuring/drawing
  try {
    await Promise.all([
      document.fonts.load(`600 30px ${FONT_STACK}`),
      document.fonts.load(`400 24px ${FONT_STACK}`),
    ])
  } catch {
    // fall back to system fonts
  }

  // Avatar is optional — never fail the whole export if it can't load
  let avatarImg: HTMLImageElement | null = null
  if (contributor?.avatar) {
    try {
      avatarImg = await loadImage(contributor.avatar, true)
    } catch {
      avatarImg = null
    }
  }

  const padding = 40
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Failed to get canvas context")

  const width = qrImg.width + padding * 2
  const maxTextWidth = width - padding * 2

  // Measure first so the canvas height fits the content
  const titleLineHeight = 44
  ctx.font = `bold 36px ${FONT_STACK}`
  const titleLines = wrapText(ctx, title, maxTextWidth)

  const subtitleHeight = subtitle ? 28 + 12 : 0

  const avatarSize = 80
  const avatarGap = 20
  const nameFont = `600 30px ${FONT_STACK}`
  const handleFont = `400 24px ${FONT_STACK}`
  const footerTopMargin = 32
  const footerHeight = contributor ? footerTopMargin + avatarSize : 0

  const height =
    padding +
    qrImg.height +
    24 +
    titleLines.length * titleLineHeight +
    12 +
    subtitleHeight +
    footerHeight +
    padding

  canvas.width = width
  canvas.height = height

  // Background
  ctx.fillStyle = "#FFFFFF"
  ctx.fillRect(0, 0, width, height)

  // QR
  ctx.drawImage(qrImg, padding, padding)

  // Title
  ctx.fillStyle = "#000000"
  ctx.textAlign = "center"
  ctx.textBaseline = "top"
  ctx.font = `bold 36px ${FONT_STACK}`

  const centerX = width / 2
  let y = padding + qrImg.height + 24
  for (const line of titleLines) {
    ctx.fillText(line, centerX, y)
    y += titleLineHeight
  }
  y += 12

  // Subtitle
  if (subtitle) {
    ctx.font = `28px ${FONT_STACK}`
    ctx.fillText(subtitle, centerX, y)
  }

  // Contributor block: [avatar] [name / @username], right-aligned at the bottom
  if (contributor) {
    const handle = `@${contributor.username}`

    ctx.font = nameFont
    const nameWidth = ctx.measureText(contributor.name).width
    ctx.font = handleFont
    const handleWidth = ctx.measureText(handle).width

    const textWidth = Math.max(nameWidth, handleWidth)
    const groupWidth = avatarSize + avatarGap + textWidth

    const rightEdge = width - padding
    const left = rightEdge - groupWidth
    const rowCenterY = height - padding - avatarSize / 2

    // Avatar (circular, object-fit: cover) or an initial as fallback
    const avatarCx = left + avatarSize / 2
    ctx.save()
    ctx.beginPath()
    ctx.arc(avatarCx, rowCenterY, avatarSize / 2, 0, Math.PI * 2)
    ctx.closePath()
    ctx.clip()

    if (avatarImg) {
      const side = Math.min(avatarImg.width, avatarImg.height)
      const sx = (avatarImg.width - side) / 2
      const sy = (avatarImg.height - side) / 2
      ctx.drawImage(
        avatarImg,
        sx,
        sy,
        side,
        side,
        left,
        rowCenterY - avatarSize / 2,
        avatarSize,
        avatarSize
      )
    } else {
      ctx.fillStyle = "#E5E7EB"
      ctx.fillRect(left, rowCenterY - avatarSize / 2, avatarSize, avatarSize)
      ctx.fillStyle = "#6B7280"
      ctx.font = `600 34px ${FONT_STACK}`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(
        (contributor.name.trim()[0] ?? "?").toUpperCase(),
        avatarCx,
        rowCenterY
      )
    }
    ctx.restore()

    // Verified badge at the avatar's bottom-right
    if (contributor.verified) {
      const badgeR = 14
      const angle = Math.PI / 4 // 45° → bottom-right of the circle
      const bx = avatarCx + Math.cos(angle) * (avatarSize / 2 - 4)
      const by = rowCenterY + Math.sin(angle) * (avatarSize / 2 - 4)
      drawVerifiedBadge(ctx, bx, by, badgeR)
    }

    // Name (semibold) + handle (muted), vertically centered against the avatar
    const textX = left + avatarSize + avatarGap
    const nameHeight = 30
    const handleHeight = 24
    const lineGap = 8
    const textBlockHeight = nameHeight + lineGap + handleHeight
    const textTop = rowCenterY - textBlockHeight / 2

    ctx.textAlign = "left"
    ctx.textBaseline = "top"

    ctx.font = nameFont
    ctx.fillStyle = "#111111"
    ctx.fillText(contributor.name, textX, textTop)

    ctx.font = handleFont
    ctx.fillStyle = "#6B7280"
    ctx.fillText(handle, textX, textTop + nameHeight + lineGap)
  }

  return canvas.toDataURL("image/png")
}

export async function generateNoteQrCompositeDataUrl({
  url,
  title,
  subject,
  course,
  grade,
  eduLevel,
  contributor,
}: {
  url: string
  eduLevel: string
  title: string
  subject: string
  course: string
  grade?: string | null
  contributor?: QRContributor
}): Promise<string> {
  return generateQrWithCaptionDataUrl({
    url,
    title,
    subtitle: `${eduLevel} · ${course}${grade ? ` · ${grade} · ${subject}` : ""}`,
    contributor,
  })
}
