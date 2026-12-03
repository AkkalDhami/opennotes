import type { ComponentType, SVGProps } from "react"

import { FacebookLogo } from "@/components/logos/facebook"
import { GithubLogo } from "@/components/logos/github"
import { InstagramLogo } from "@/components/logos/instagram"
import { LinkedinLogo } from "@/components/logos/linkedin"
import { XLogo } from "@/components/logos/x"
import { YoutubeLogo } from "@/components/logos/youtube"
import type { SocialPlatform } from "@/validations/contributor"

type SocialIconProps = Omit<SVGProps<SVGSVGElement>, "mode" | "type">
type SocialIconComponent = ComponentType<SocialIconProps>

const iconProps: SocialIconProps = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true,
  focusable: false,
}

export const WebsiteIcon = (props: SocialIconProps) => (
  <svg {...iconProps} {...props} stroke="currentColor" strokeWidth={1.8}>
    <circle cx="12" cy="12" r="9" />
    <path
      d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export const FacebookIcon = (props: SocialIconProps) => (
  <FacebookLogo
    width={24}
    height={24}
    aria-hidden
    focusable={false}
    {...props}
    variant="mono"
    title=""
  />
)

export const InstagramIcon = (props: SocialIconProps) => (
  <InstagramLogo
    width={24}
    height={24}
    aria-hidden
    focusable={false}
    {...props}
    variant="mono"
    title=""
  />
)

export const GitHubIcon = (props: SocialIconProps) => (
  <GithubLogo
    width={24}
    height={24}
    aria-hidden
    focusable={false}
    {...props}
    variant="mono"
    title=""
  />
)

export const LinkedInIcon = (props: SocialIconProps) => (
  <LinkedinLogo
    width={24}
    height={24}
    aria-hidden
    focusable={false}
    {...props}
    variant="mono"
    title=""
  />
)

export const XIcon = (props: SocialIconProps) => (
  <XLogo
    width={24}
    height={24}
    aria-hidden
    focusable={false}
    {...props}
    variant="mono"
    title=""
  />
)

export const YouTubeIcon = (props: SocialIconProps) => (
  <YoutubeLogo
    width={24}
    height={24}
    aria-hidden
    focusable={false}
    {...props}
    variant="mono"
    title=""
  />
)

export const TikTokIcon = (props: SocialIconProps) => (
  <svg {...iconProps} {...props}>
    <path
      fill="currentColor"
      d="M19.59 6.69a5.46 5.46 0 0 1-3.38-3.38A5.46 5.46 0 0 1 15.9 2h-3.5v13.07a2.85 2.85 0 1 1-2.85-2.85c.3 0 .59.05.85.14V8.8a6.35 6.35 0 0 0-.85-.06 6.33 6.33 0 1 0 6.33 6.33V8.34a8.9 8.9 0 0 0 4.3 1.1V5.97c-.2 0-.4-.02-.59-.05Z"
    />
  </svg>
)

export const DiscordIcon = (props: SocialIconProps) => (
  <svg {...iconProps} {...props}>
    <path
      fill="currentColor"
      d="M19.54 5.04a19.1 19.1 0 0 0-4.72-1.46l-.58 1.18a17.5 17.5 0 0 0-4.48 0l-.58-1.18a19.1 19.1 0 0 0-4.72 1.46C1.47 9.43.67 13.74 1.07 18.01a19.3 19.3 0 0 0 5.8 2.94l1.25-2.03a12.7 12.7 0 0 1-1.97-.94l.48-.37a13.5 13.5 0 0 0 10.74 0l.48.37c-.62.37-1.29.68-1.97.94l1.25 2.03a19.3 19.3 0 0 0 5.8-2.94c.47-4.96-.8-9.23-3.37-12.97Zm-11.1 9.78c-1.1 0-2-1-2-2.23s.88-2.23 2-2.23 2 1 2 2.23-.88 2.23-2 2.23Zm7.12 0c-1.1 0-2-1-2-2.23s.88-2.23 2-2.23 2 1 2 2.23-.88 2.23-2 2.23Z"
    />
  </svg>
)

export const TelegramIcon = (props: SocialIconProps) => (
  <svg {...iconProps} {...props}>
    <path
      fill="currentColor"
      d="M21.94 4.16 18.7 19.44c-.24 1.08-.88 1.35-1.79.84l-4.96-3.66-2.4 2.31c-.27.27-.5.5-1.02.5l.36-5.05 9.2-8.31c.4-.36-.09-.56-.62-.2L6.1 12.98 1.2 11.45c-1.07-.34-1.1-1.07.22-1.58L20.6 2.4c.9-.34 1.69.22 1.34 1.76Z"
    />
  </svg>
)

const socialIconMap: Record<string, SocialIconComponent> = {
  WEBSITE: WebsiteIcon,
  WEB: WebsiteIcon,
  FACEBOOK: FacebookIcon,
  INSTAGRAM: InstagramIcon,
  GITHUB: GitHubIcon,
  LINKEDIN: LinkedInIcon,
  X: XIcon,
  TWITTER: XIcon,
  YOUTUBE: YouTubeIcon,
  TIKTOK: TikTokIcon,
  DISCORD: DiscordIcon,
  TELEGRAM: TelegramIcon,
}

export function getSocialPlatformIcons(
  platform: SocialPlatform
): SocialIconComponent | undefined {
  return socialIconMap[String(platform).toUpperCase()]
}
