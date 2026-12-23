import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  required?: boolean
  error?: string
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  containerClassName?: string
  labelAction?: ReactNode
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      required,
      error,
      leftIcon,
      rightIcon,
      className,
      containerClassName,
      labelAction,
      id,
      ...props
    },
    ref,
  ) => {
    const inputId = id ?? props.name

    return (
      <div className={cn('flex flex-col gap-1 w-full', containerClassName)}>
        {(label || labelAction) && (
          <div className="flex items-center justify-between gap-2">
            {label && (
              <label
                htmlFor={inputId}
                className="text-large font-medium text-grey-900 text-left"
              >
                {label}
                {required && <span className="text-danger ml-0.5">*</span>}
              </label>
            )}
            {labelAction}
          </div>
        )}

        <div
          className={cn(
            'flex items-center gap-2 rounded-control border bg-brand-white px-3 py-2 transition-colors',
            error
              ? 'border-danger focus-within:border-danger'
              : 'border-secondary-soft focus-within:border-brand-primary',
          )}
        >
          {leftIcon && (
            <span className="shrink-0 text-grey-400">{leftIcon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full min-w-0 bg-transparent text-large text-grey-900 placeholder:text-grey-300 outline-none',
              className,
            )}
            {...props}
          />
          {rightIcon && (
            <span className="shrink-0 text-grey-400">{rightIcon}</span>
          )}
        </div>

        {error && (
          <p className="text-small text-danger text-left">{error}</p>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'

export default Input
