import { useNavigate } from 'react-router-dom'
import StatusPage from '@/components/shared/StatusPage'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import { useAuthStore } from '../stores/authStore'

interface ServerErrorPageProps {
  message?: string
  onRetry?: () => void
}

const ServerErrorPage = ({ message, onRetry }: ServerErrorPageProps) => {
  const navigate = useNavigate()
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const homePath = hasPermission('dashboard:view') ? '/dashboard' : '/pos'
  const actionLabel = hasPermission('dashboard:view')
    ? 'Back to Dashboard'
    : 'Back to POS'

  return (
    <StatusPage
      illustration={
        <Image
          src="/images/status/error-500.svg"
          alt="Server error 500 illustration"
          containerClassName="w-full max-w-105"
          className="w-full h-auto"
          skeletonClassName="min-h-75 rounded-card"
        />
      }
      title="Oops, something went wrong"
      description={
        message ??
        'Server Error 500. We apologise and are fixing the problem. Please try again at a later stage'
      }
      actionLabel={onRetry ? 'Try Again' : actionLabel}
      onAction={
        onRetry
          ? onRetry
          : () => {
              navigate(homePath)
            }
      }
      secondaryAction={
        onRetry ? (
          <Button
            variant="outline"
            onClick={() => {
              onRetry()
              navigate(homePath)
            }}
          >
            {actionLabel}
          </Button>
        ) : undefined
      }
    />
  )
}

export default ServerErrorPage
