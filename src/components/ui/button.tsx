import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-md border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary bg-linear-to-b from-white/20 via-transparent to-black/15 text-primary-foreground antialiased shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25),inset_0_-2px_4px_0_rgba(0,0,0,0.25)] duration-150 ease-out hover:brightness-110 active:brightness-95",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        success: "bg-green-500 text-background hover:bg-green-600",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
        brand:
          "active:scale-[0.985]disabled:pointer-events-none inline-flex shrink-0 items-center justify-center rounded-lg bg-primary font-medium whitespace-nowrap text-primary-foreground shadow-[inset_0_1px_0_#ffffff24,inset_0_1px_2px_-.5px_#ffffff1f,inset_0_8px_24px_-4px_#ffffff1a,inset_0_-4px_12px_-4px_#ffffff0f,0_.5px_.5px_#00000014,0_2px_2px_-1px_#00000014,0_3px_3px_-1.5px_#00000014,0_5px_5px_-2.5px_#00000012,0_8px_8px_-3px_#0000000f,0_12px_12px_-6px_#0000000d] transition-[box-shadow,scale] duration-500 ease-out outline-none select-none hover:shadow-[inset_0_1px_0_#ffffff45,inset_0_1px_2px_-.5px_#ffffff3d,inset_0_8px_24px_-4px_#ffffff38,inset_0_-4px_12px_-4px_#ffffff26,0_.5px_.5px_#00000014,0_2px_2px_-1px_#00000014,0_3px_3px_-1.5px_#00000014,0_5px_5px_-2.5px_#00000012,0_8px_8px_-3px_#0000000f,0_12px_12px_-6px_#0000000d] focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 disabled:opacity-50 motion-reduce:transition-none",
      },
      size: {
        default:
          "h-9 gap-2.5 px-3 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-2.5 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-2.5 rounded-[min(var(--radius-md),10px)] px-2.5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-10 gap-3 px-4 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-9",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
