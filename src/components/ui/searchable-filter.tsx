"use client"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox"

export type Opt = {
  value: string
  label: string
}

export const ALL = "__all"

export function SearchableFilter({
  value,
  onValueChange,
  options,
  placeholder,
  ariaLabel,
  disabled,
}: {
  value: string
  onValueChange: (value: string) => void
  options: Opt[]
  placeholder: string
  ariaLabel: string
  disabled?: boolean
}) {
  const items: Opt[] = [
    {
      value: ALL,
      label: "All",
    },
    ...options,
  ]
  const selectedItem =
    items.find((o) => o.value !== ALL && o.value === value) ?? items[0]

  return (
    <Combobox
      items={items}
      value={selectedItem}
      onValueChange={(opt: Opt | null) => {
        onValueChange(opt ? opt.value : ALL)
      }}
      isItemEqualToValue={(a: Opt | null, b: Opt | null) =>
        a?.value === b?.value
      }
      disabled={disabled}
    >
      <ComboboxTrigger
        aria-label={ariaLabel}
        className="flex h-9 w-full items-center justify-between gap-1.5 rounded-md border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30 dark:hover:bg-input/50"
      >
        <span className="flex-1 truncate text-left">
          <ComboboxValue placeholder="All" />
        </span>
      </ComboboxTrigger>

      <ComboboxContent
        className="w-(--anchor-width) min-w-(--anchor-width)"
        align="start"
        sideOffset={4}
      >
        <ComboboxInput
          placeholder={placeholder}
          showTrigger={false}
          showSearchIcon={true}
        />
        <ComboboxEmpty>No results found.</ComboboxEmpty>
        <ComboboxList>
          {(item: Opt) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
