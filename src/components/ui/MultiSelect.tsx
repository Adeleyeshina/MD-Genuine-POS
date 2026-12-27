import { Check, ChevronDown, Plus, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useDisclosure } from '@/hooks/useDisclosure'
import { cn } from '@/lib/utils'

export interface MultiSelectOption {
  label: string
  value: string
}

interface MultiSelectProps {
  label?: string
  required?: boolean
  placeholder?: string
  options: Array<MultiSelectOption>
  value: Array<string>
  onChange: (value: Array<string>) => void
  allowCreate?: boolean
  error?: string
  disabled?: boolean
}

const MultiSelect = ({
  label,
  required = false,
  placeholder = 'Select options...',
  options,
  value,
  onChange,
  allowCreate = false,
  error,
  disabled = false,
}: MultiSelectProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const dropdown = useDisclosure()
  const [query, setQuery] = useState('')

  useClickOutside(containerRef, dropdown.close, dropdown.isOpen)

  const trimmedQuery = query.trim()

  const filteredOptions = useMemo(() => {
    if (!trimmedQuery) return options
    const lower = trimmedQuery.toLowerCase()
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(lower) ||
        opt.value.toLowerCase().includes(lower),
    )
  }, [options, trimmedQuery])

  const hasExactMatch = useMemo(() => {
    if (!trimmedQuery) return true
    const lower = trimmedQuery.toLowerCase()
    return (
      options.some(
        (opt) =>
          opt.label.toLowerCase() === lower ||
          opt.value.toLowerCase() === lower,
      ) || value.some((v) => v.toLowerCase() === lower)
    )
  }, [options, value, trimmedQuery])

  const getLabel = (val: string) =>
    options.find((opt) => opt.value === val)?.label ?? val

  const toggleValue = (val: string) => {
    if (value.includes(val)) {
      onChange(value.filter((item) => item !== val))
    } else {
      onChange([...value, val])
    }
  }

  const handleAddCustom = () => {
    if (!trimmedQuery || hasExactMatch) return
    onChange([...value, trimmedQuery])
    setQuery('')
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      {label && (
        <label className="text-medium font-medium text-grey-900">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onClick={() => {
          if (!disabled) dropdown.toggle()
        }}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            dropdown.toggle()
          }
        }}
        className={cn(
          'min-h-10 w-full rounded-control border bg-brand-white px-2.5 py-1.5 text-large flex items-center justify-between gap-2 outline-none transition-colors cursor-pointer',
          disabled && 'opacity-60 cursor-not-allowed',
          error
            ? 'border-danger focus:border-danger'
            : dropdown.isOpen
              ? 'border-brand-primary'
              : 'border-secondary-soft hover:border-grey-300',
        )}
      >
        <div className="flex flex-wrap items-center gap-1.5 min-w-0 flex-1">
          {value.length === 0 ? (
            <span className="text-grey-400 px-0.5">{placeholder}</span>
          ) : (
            value.map((val) => (
              <span
                key={val}
                className="inline-flex items-center gap-1 rounded-sm bg-primary-100 px-2 py-0.5 text-small font-medium text-brand-primary max-w-full"
              >
                <span className="truncate">{getLabel(val)}</span>
                <button
                  type="button"
                  aria-label={`Remove ${getLabel(val)}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    toggleValue(val)
                  }}
                  className="hover:text-danger cursor-pointer shrink-0"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))
          )}
        </div>

        <ChevronDown
          className={cn(
            'size-4 text-grey-500 shrink-0 transition-transform',
            dropdown.isOpen && 'rotate-180',
          )}
        />
      </div>

      {dropdown.isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 rounded-control border border-secondary-soft bg-brand-white shadow-lg z-30 overflow-hidden">
          <div className="p-2 border-b border-secondary-soft flex items-center gap-2">
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (allowCreate && trimmedQuery && !hasExactMatch) {
                    handleAddCustom()
                  } else if (filteredOptions.length === 1) {
                    toggleValue(filteredOptions[0].value)
                  }
                }
              }}
              placeholder={
                allowCreate ? 'Search or add custom...' : 'Search options...'
              }
              className="h-8.5 w-full rounded-control border border-secondary-soft bg-light-400 px-2.5 text-medium text-grey-900 placeholder:text-grey-400 outline-none focus:border-brand-primary"
            />
          </div>

          {value.length > 0 && (
            <div className="px-3 py-1.5 border-b border-secondary-soft flex items-center justify-between text-xsmall text-grey-500">
              <span>{value.length} selected</span>
              <button
                type="button"
                onClick={() => onChange([])}
                className="font-medium text-danger hover:underline cursor-pointer"
              >
                Clear all
              </button>
            </div>
          )}

          <div className="max-h-52 overflow-y-auto py-1">
            {allowCreate && trimmedQuery && !hasExactMatch && (
              <button
                type="button"
                onClick={handleAddCustom}
                className="w-full px-3 py-2 text-left text-medium font-medium text-brand-primary hover:bg-primary-100 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Plus className="size-4 shrink-0" />
                <span className="truncate">Add &ldquo;{trimmedQuery}&rdquo;</span>
              </button>
            )}

            {filteredOptions.length === 0 && (!allowCreate || !trimmedQuery) ? (
              <p className="px-3 py-2.5 text-small text-grey-500 text-center">
                No matching options
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = value.includes(opt.value)
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleValue(opt.value)}
                    className={cn(
                      'w-full px-3 py-2 text-left text-medium flex items-center justify-between gap-2 cursor-pointer transition-colors',
                      isSelected
                        ? 'bg-primary-100/70 text-brand-primary font-medium'
                        : 'text-grey-700 hover:bg-light-400',
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span
                      className={cn(
                        'size-4 rounded-sm border flex items-center justify-center shrink-0',
                        isSelected
                          ? 'bg-brand-primary border-brand-primary text-brand-white'
                          : 'border-grey-300 bg-brand-white',
                      )}
                    >
                      {isSelected && <Check className="size-3" />}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xsmall text-danger">{error}</p>}
    </div>
  )
}

export default MultiSelect
