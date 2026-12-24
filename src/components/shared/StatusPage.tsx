import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'

interface StatusPageProps {
  illustration: ReactNode
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  onAction?: () => void
  secondaryAction?: ReactNode
  inline?: boolean
}

const StatusPage = ({
  illustration,
  title,
  description,
  actionLabel = 'Back to Dashboard',
  actionTo = '/',
  onAction,
  secondaryAction,
  inline = false,
}: StatusPageProps) => {
  const navigate = useNavigate()

  const handleAction = () => {
    if (onAction) {
      onAction()
      return
    }
    navigate(actionTo)
  }

  return (
    <main
      className={
        inline
          ? 'w-full min-h-[calc(100vh-7.5rem)] bg-brand-white border border-secondary-soft rounded-card flex items-center justify-center px-4 py-10'
          : 'min-h-screen w-full bg-light-500 flex items-center justify-center px-4 py-10'
      }
    >
      <section className="flex flex-col items-center gap-8 max-w-2xl w-full text-center">
        <div className="w-full flex items-center justify-center">
          {illustration}
        </div>

        <div className="flex flex-col items-center gap-2">
          <h1 className="heading-2 text-grey-900">{title}</h1>
          <p className="text-xlarge font-medium text-grey-600 max-w-115">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            onClick={handleAction}
            leftIcon={
              <img
                src="/images/icons/circle-arrow-left.svg"
                alt=""
                className="size-3.25 shrink-0"
              />
            }
          >
            {actionLabel}
          </Button>
          {secondaryAction}
        </div>
      </section>
    </main>
  )
}

export default StatusPage
