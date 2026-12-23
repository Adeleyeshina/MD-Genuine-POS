import { useState, type ImgHTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  containerClassName?: string
  skeletonClassName?: string
  fallback?: ReactNode
  fallbackSrc?: string
}

const Image = ({
  src,
  alt = '',
  className,
  containerClassName,
  skeletonClassName,
  fallback,
  fallbackSrc,
  onLoad,
  onError,
  ...props
}: ImageProps) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading')
  const [activeSrc, setActiveSrc] = useState(src)

  // Reset loading state if src prop changes
  if (src !== activeSrc && status !== 'error') {
    setActiveSrc(src)
    setStatus('loading')
  }

  return (
    <div className={cn('relative overflow-hidden', containerClassName)}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className={cn(
            'absolute inset-0 animate-pulse bg-secondary-soft/70',
            skeletonClassName,
          )}
        />
      )}

      {status === 'error' && fallback ? (
        <div className="flex size-full items-center justify-center bg-light-700 text-grey-400 text-small">
          {fallback}
        </div>
      ) : (
        <img
          src={status === 'error' && fallbackSrc ? fallbackSrc : activeSrc}
          alt={alt}
          onLoad={(e) => {
            setStatus('loaded')
            onLoad?.(e)
          }}
          onError={(e) => {
            if (fallbackSrc && activeSrc !== fallbackSrc) {
              setActiveSrc(fallbackSrc)
              setStatus('loading')
            } else {
              setStatus('error')
            }
            onError?.(e)
          }}
          className={cn(
            'transition-opacity duration-200',
            status === 'loading' ? 'opacity-0' : 'opacity-100',
            className,
          )}
          {...props}
        />
      )}
    </div>
  )
}

export default Image
