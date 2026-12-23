import { ChevronDown } from 'lucide-react'
import { forwardRef, type ReactNode, type SelectHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export interface SelectOption {
  label: string
  value: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  required?: boolean
  error?: string
  options: Array<SelectOption>
  placeholder?: string
  labelAction?: ReactNode
  containerClassName?: string
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      required,
      error,
      options,
      placeholder = 'Select',
      labelAction,
      className,
      containerClassName,
      id,
      ...props
    },
    ref,
  ) => {
    const selectId = id ?? props.name

    return (
      <div className={cn('flex flex-col gap-1 w-full', containerClassName)}>
        {(label || labelAction) && (
          <div className="flex items-center justify-between gap-2">
            {label && (
              <label
                htmlFor={selectId}
                className="text-large font-medium text-grey-900 text-left"
              >
                {label}
                {required && <span className="text-danger ml-0.5">*</span>}
              </label>
            )}
            {labelAction}
          </div>
        )}

        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cn(
              'w-full h-9.5 appearance-none rounded-control border bg-brand-white pl-3 pr-9 text-large text-grey-900 outline-none transition-colors cursor-pointer',
              error
                ? 'border-danger focus:border-danger'
                : 'border-secondary-soft focus:border-brand-primary',
              className,
            )}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-3.5 text-grey-600" />
        </div>

        {error && <p className="text-small text-danger text-left">{error}</p>}
      </div>
    )
  },
)

Select.displayName = 'Select'

export default Select
