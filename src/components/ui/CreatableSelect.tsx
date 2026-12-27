import { Check, ChevronDown, Plus } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useDisclosure } from '@/hooks/useDisclosure'
import { cn } from '@/lib/utils'

export interface CreatableOption {
  label: string
  value: string
}

interface CreatableSelectProps {
  label?: string
  required?: boolean
  placeholder?: string
  options: Array<CreatableOption>
  value: string
  onChange: (value: string) => void
  allowCreate?: boolean
  error?: string
  disabled?: boolean
}

const CreatableSelect = ({
  label,
  required = false,
  placeholder = 'Select or type...',
  options,
  value,
  onChange,
  allowCreate = true,
  error,
  disabled = false,
}: CreatableSelectProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const dropdown = useDisclosure()
  const [query, setQuery] = useState('')

  useClickOutside(containerRef, dropdown.close, dropdown.isOpen)

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value || opt.label === value),
    [options, value],
  )

  const displayLabel = selectedOption ? selectedOption.label : value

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
    return options.some(
      (opt) =>
        opt.label.toLowerCase() === lower || opt.value.toLowerCase() === lower,
    )
  }, [options, trimmedQuery])

  const handleSelect = (nextValue: string) => {
    onChange(nextValue)
    setQuery('')
    dropdown.close()
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      {label && (
        <label className="text-medium font-medium text-grey-900">
          {label}
          {required && <span className="text-danger ml-0.5">*</span>}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={dropdown.toggle}
        className={cn(
          'h-10 w-full rounded-control border bg-brand-white px-3 text-large flex items-center justify-between gap-2 text-left outline-none transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed',
          error
            ? 'border-danger focus:border-danger'
            : dropdown.isOpen
              ? 'border-brand-primary'
              : 'border-secondary-soft hover:border-grey-300',
        )}
      >
        <span
          className={cn(
            'truncate',
            displayLabel ? 'text-grey-900' : 'text-grey-400',
          )}
        >
          {displayLabel || placeholder}
        </span>
        <ChevronDown
          className={cn(
            'size-4 text-grey-500 shrink-0 transition-transform',
            dropdown.isOpen && 'rotate-180',
          )}
        />
      </button>

      {dropdown.isOpen && (
        <div className="absolute left-0 right-0 top-full mt-1 rounded-control border border-secondary-soft bg-brand-white shadow-lg z-30 overflow-hidden">
          <div className="p-2 border-b border-secondary-soft">
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  if (allowCreate && trimmedQuery && !hasExactMatch) {
                    handleSelect(trimmedQuery)
                  } else if (filteredOptions.length === 1) {
                    handleSelect(filteredOptions[0].value)
                  }
                }
              }}
              placeholder={
                allowCreate ? 'Search or type custom value...' : 'Search...'
              }
              className="h-8.5 w-full rounded-control border border-secondary-soft bg-light-400 px-2.5 text-medium text-grey-900 placeholder:text-grey-400 outline-none focus:border-brand-primary"
            />
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {allowCreate && trimmedQuery && !hasExactMatch && (
              <button
                type="button"
                onClick={() => handleSelect(trimmedQuery)}
                className="w-full px-3 py-2 text-left text-medium font-medium text-brand-primary hover:bg-primary-100 flex items-center gap-2 cursor-pointer transition-colors"
              >
                <Plus className="size-4 shrink-0" />
                <span className="truncate">Use &ldquo;{trimmedQuery}&rdquo;</span>
              </button>
            )}

            {filteredOptions.length === 0 && (!allowCreate || !trimmedQuery) ? (
              <p className="px-3 py-2.5 text-small text-grey-500 text-center">
                No matching options
              </p>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.value === value || opt.label === value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      'w-full px-3 py-2 text-left text-medium flex items-center justify-between gap-2 cursor-pointer transition-colors',
                      isSelected
                        ? 'bg-primary-100 text-brand-primary font-semibold'
                        : 'text-grey-700 hover:bg-light-400',
                    )}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="size-3.5 shrink-0" />}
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

export default CreatableSelect
