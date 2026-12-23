import { cva, type VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-control font-medium whitespace-nowrap transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-brand-primary text-brand-white hover:bg-primary-900',
        secondary: 'bg-brand-secondary text-brand-white hover:bg-secondary-900',
        outline: 'border border-grey-200 bg-brand-white text-grey-900 hover:bg-light-500',
        ghost: 'text-grey-700 hover:bg-light-800',
        danger: 'bg-danger text-brand-white hover:bg-danger-900',
      },
      size: {
        sm: 'px-2.5 py-1.5 text-small',
        md: 'px-3 py-1.75 text-medium',
        lg: 'px-4 py-2.5 text-large',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

const Button = ({
  className,
  variant,
  size,
  leftIcon,
  rightIcon,
  children,
  type = 'button',
  ...props
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  )
}

export default Button
