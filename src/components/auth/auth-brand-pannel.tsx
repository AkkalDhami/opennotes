import { cn } from "@/lib/utils"
import { Logo } from "@/components/shared/logo"
import { Heading } from "@/components/ui/heading"
import { Highlight } from "@/components/ui/highlight"

interface AuthBrandPanelProps {
  className?: string
  headline?: [string, string]
  description?: string
}

export function AuthBrandPanel({
  className,
  headline = ["Borrow great notes.", "Share yours."],
  description = "A place where students discover, share, and learn from notes together.",
}: AuthBrandPanelProps) {
  return (
    <section
      className={cn(
        "hidden w-full flex-col justify-center space-y-8 px-4 lg:flex",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Logo size="lg" />
      </div>

      <Heading
        as="h1"
        className="text-5xl leading-[1.3] font-medium tracking-tight xl:text-6xl"
      >
        {headline[0]}
        <br />
        <Highlight animate={false}>{headline[1]}</Highlight>
      </Heading>
      <p className="max-w-[40ch] text-lg leading-relaxed text-muted-foreground">
        {description}
      </p>
    </section>
  )
}
