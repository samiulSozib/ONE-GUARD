'use client'

import { ReactNode, useEffect, useMemo, useRef, useState } from 'react'
import { Search, ChevronDown, Check, Loader2 } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface SearchableDropdownOption {
  value: string | number
  label: string
  [key: string]: unknown
}

/** 🔴 THIS MUST BE EXPORTED */
export interface SearchableDropdownProps {
  value?: string | number
  onValueChange: (value: string | number) => void
  options: SearchableDropdownOption[]
  onSearch?: (searchTerm: string) => void
  placeholder?: string
  disabled?: boolean
  isLoading?: boolean
  emptyMessage?: string
  searchPlaceholder?: string
  className?: string
  triggerClassName?: string
  renderOption?: (option: SearchableDropdownOption) => ReactNode
  displayValue?: (
    value: string | number | undefined,
    options: SearchableDropdownOption[]
  ) => string
  selectedLabel?: string
  hasMore?: boolean
  isLoadingMore?: boolean
  onLoadMore?: () => void
  onOpenChange?: (open: boolean) => void
  /** When true, options are already filtered by the API. */
  remoteSearch?: boolean
  totalCount?: number
}

export function SearchableDropdown({
  value,
  onValueChange,
  options,
  onSearch,
  placeholder = "Select an option",
  disabled = false,
  isLoading = false,
  emptyMessage = "No options found",
  searchPlaceholder = "Search...",
  className,
  triggerClassName,
  renderOption,
  displayValue,
  selectedLabel,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  onOpenChange,
  remoteSearch,
  totalCount,
}: SearchableDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const listRef = useRef<HTMLDivElement>(null)
  const skipLocalFilter = remoteSearch === true || (remoteSearch !== false && Boolean(onSearch))

  const selectedOption = options.find(opt => String(opt.value) === String(value))

  const filteredOptions = useMemo(() => {
    if (skipLocalFilter) return options
    const term = searchTerm.trim().toLowerCase()
    if (!term) return options
    return options.filter(option => option.label.toLowerCase().includes(term))
  }, [options, searchTerm, skipLocalFilter])

  useEffect(() => {
    if (!onSearch) return
    const timer = setTimeout(() => {
      onSearch(searchTerm)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchTerm, onSearch])

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    onOpenChange?.(open)
    if (!open) {
      setSearchTerm("")
      onSearch?.("")
    }
  }

  const handleSelect = (option: SearchableDropdownOption) => {
    onValueChange(option.value)
    handleOpenChange(false)
  }

  const maybeLoadMore = () => {
    const node = listRef.current
    if (!node || !onLoadMore || !hasMore || isLoadingMore || isLoading) return
    if (node.scrollHeight <= node.clientHeight + 8 || node.scrollTop + node.clientHeight >= node.scrollHeight - 32) {
      onLoadMore()
    }
  }

  useEffect(() => {
    if (!isOpen) return
    const frame = window.requestAnimationFrame(() => maybeLoadMore())
    return () => window.cancelAnimationFrame(frame)
  }, [isOpen, filteredOptions.length, hasMore, isLoading, isLoadingMore])

  const displayText = displayValue
    ? displayValue(value, options)
    : selectedOption?.label || selectedLabel || placeholder

  const hasValue = value !== undefined && value !== null && value !== "" && value !== 0

  return (
    <div className={cn("relative", className)}>
      <Popover open={isOpen} onOpenChange={handleOpenChange} modal>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={isOpen}
            disabled={disabled}
            className={cn(
              "w-full justify-between h-11 px-3",
              !hasValue && "text-muted-foreground",
              triggerClassName
            )}
          >
            <span className="truncate">{displayText}</span>
            <ChevronDown
              className={cn(
                "ml-2 h-4 w-4 opacity-50 transition-transform",
                isOpen && "rotate-180"
              )}
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={4}
          className="z-[80] w-[var(--radix-popover-trigger-width)] p-0"
          onOpenAutoFocus={(event) => event.preventDefault()}
          onWheel={(event) => event.stopPropagation()}
        >
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                autoFocus
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder={searchPlaceholder}
                className="pl-8 h-9"
              />
            </div>
          </div>

          <div
            ref={listRef}
            className="max-h-60 overflow-y-auto overscroll-contain"
            onScroll={maybeLoadMore}
          >
            {isLoading ? (
              <div className="py-4 text-center text-sm flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="py-4 text-center text-sm text-gray-500">
                {emptyMessage}
              </div>
            ) : (
              filteredOptions.map(option => (
                <button
                  key={String(option.value)}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={cn(
                    "flex w-full items-center px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800",
                    String(value) === String(option.value) && "bg-gray-100 dark:bg-gray-800"
                  )}
                >
                  {renderOption ? renderOption(option) : (
                    <>
                      <span className="flex-1 truncate text-left">{option.label}</span>
                      {String(value) === String(option.value) && <Check className="h-4 w-4 text-blue-600" />}
                    </>
                  )}
                </button>
              ))
            )}

            {isLoadingMore && (
              <div className="py-2 text-center text-xs text-muted-foreground flex items-center justify-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin" />
                Loading more...
              </div>
            )}
          </div>

          {(typeof totalCount === "number" || hasMore) && (
            <div className="border-t px-3 py-1.5 text-[11px] text-muted-foreground">
              {typeof totalCount === "number"
                ? `${filteredOptions.length} of ${totalCount}`
                : hasMore
                  ? "Scroll for more"
                  : null}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  )
}
