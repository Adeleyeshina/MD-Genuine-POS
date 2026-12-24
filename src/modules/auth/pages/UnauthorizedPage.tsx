import { useNavigate } from 'react-router-dom'
import StatusPage from '@/components/shared/StatusPage'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import { useAuthStore } from '../stores/authStore'

interface UnauthorizedPageProps {
  inline?: boolean
}

const UnauthorizedPage = ({ inline = false }: UnauthorizedPageProps) => {
  const navigate = useNavigate()
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const homePath = hasPermission('dashboard:view') ? '/dashboard' : '/pos'
  const actionLabel = hasPermission('dashboard:view')
    ? 'Back to Dashboard'
    : 'Back to POS'

  return (
    <StatusPage
      inline={inline}
      illustration={
        <Image
          src="/images/status/error-403.svg"
          alt="Access restricted illustration"
          containerClassName="w-full max-w-90"
          className="w-full h-auto"
          skeletonClassName="min-h-60 rounded-card"
        />
      }
      title="Access Restricted"
      description="You don't have permission to view this page. Contact your administrator if you need access."
      actionLabel={actionLabel}
      actionTo={homePath}
      secondaryAction={
        <Button variant="outline" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      }
    />
  )
}

export default UnauthorizedPage
