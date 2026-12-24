import { useNavigate } from 'react-router-dom'
import StatusPage from '@/components/shared/StatusPage'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import { useAuthStore } from '../stores/authStore'

interface MaintenancePageProps {
  message?: string
  onRetry?: () => void
}

const MaintenancePage = ({ message, onRetry }: MaintenancePageProps) => {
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
          src="/images/status/maintenance.svg"
          alt="Under maintenance illustration"
          containerClassName="w-full max-w-120"
          className="w-full h-auto"
          skeletonClassName="min-h-75 rounded-card"
        />
      }
      title="We are Under Maintenance"
      description={
        message ??
        'Sorry for any inconvenience caused, we have almost done. Will get back soon!'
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

export default MaintenancePage
