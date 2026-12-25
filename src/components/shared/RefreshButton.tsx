import { RotateCw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface RefreshButtonProps {
  onClick?: () => unknown
  isRefreshing?: boolean
  ariaLabel?: string
  title?: string
  variant?: 'outline' | 'ghost'
  className?: string
}

const RefreshButton = ({
  onClick,
  isRefreshing = false,
  ariaLabel = 'Refresh',
  title = 'Refresh',
  variant = 'outline',
  className,
}: RefreshButtonProps) => {
  const [isLocalSpinning, setIsLocalSpinning] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleClick = async () => {
    setIsLocalSpinning(true)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }

    const result = onClick?.()
    if (result && typeof (result as Promise<unknown>).then === 'function') {
      try {
        await result
      } finally {
        setIsLocalSpinning(false)
      }
      return
    }

    timerRef.current = window.setTimeout(() => {
      setIsLocalSpinning(false)
      timerRef.current = null
    }, 600)
  }

  const spinning = isRefreshing || isLocalSpinning
  const icon = <RotateCw className={cn('size-4', spinning && 'animate-spin')} />

  if (variant === 'ghost') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={spinning}
        aria-label={ariaLabel}
        title={title}
        className={cn(
          'cursor-pointer disabled:cursor-wait disabled:opacity-80',
          className,
        )}
      >
        {icon}
      </button>
    )
  }

  return (
    <Button
      variant="outline"
      onClick={handleClick}
      disabled={spinning}
      aria-label={ariaLabel}
      title={title}
      className={cn('size-8.5 p-0', className)}
    >
      {icon}
    </Button>
  )
}

export default RefreshButton
