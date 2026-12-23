import StatusPage from '@/components/shared/StatusPage'
import Image from '@/components/ui/Image'
import { useAuthStore } from '../stores/authStore'

const ServerErrorPage = () => {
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
          skeletonClassName="min-h-75 rounded-[10px]"
        />
      }
      title="Oops, something went wrong"
      description="Server Error 500. We apologise and are fixing the problem. Please try again at a later stage"
      actionLabel={actionLabel}
      actionTo={homePath}
    />
  )
}

export default ServerErrorPage
