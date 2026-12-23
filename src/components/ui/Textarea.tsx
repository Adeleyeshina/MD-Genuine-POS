import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  required?: boolean
  error?: string
  hint?: string
  containerClassName?: string
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      required,
      error,
      hint,
      className,
      containerClassName,
      id,
      ...props
    },
    ref,
  ) => {
    const textareaId = id ?? props.name

    return (
      <div className={cn('flex flex-col gap-1 w-full', containerClassName)}>
        {label && (
          <label
            htmlFor={textareaId}
            className="text-large font-medium text-grey-900 text-left"
          >
            {label}
            {required && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}

        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'w-full min-h-28 rounded-control border bg-brand-white p-3 text-large text-grey-900 placeholder:text-grey-300 outline-none transition-colors resize-y',
            error
              ? 'border-danger focus:border-danger'
              : 'border-secondary-soft focus:border-brand-primary',
            className,
          )}
          {...props}
        />

        {error ? (
          <p className="text-small text-danger text-left">{error}</p>
        ) : (
          hint && <p className="text-small text-grey-500 text-left">{hint}</p>
        )}
      </div>
    )
  },
)

Textarea.displayName = 'Textarea'

export default Textarea
