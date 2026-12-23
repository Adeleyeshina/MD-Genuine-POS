import StatusPage from '@/components/shared/StatusPage'
import Image from '@/components/ui/Image'
import { useAuthStore } from '../stores/authStore'

const NotFoundPage = () => {
  const hasPermission = useAuthStore((s) => s.hasPermission)
  const homePath = hasPermission('dashboard:view') ? '/dashboard' : '/pos'
  const actionLabel = hasPermission('dashboard:view')
    ? 'Back to Dashboard'
    : 'Back to POS'

  return (
    <StatusPage
      illustration={
        <Image
          src="/images/status/error-404.svg"
          alt="Error 404 illustration"
          containerClassName="w-full max-w-[520px]"
          className="w-full h-auto"
          skeletonClassName="min-h-[300px] rounded-[10px]"
        />
      }
      title="Oops, something went wrong"
      description="Error 404 Page not found. Sorry the page you looking for doesn't exist or has been moved"
      actionLabel={actionLabel}
      actionTo={homePath}
    />
  )
}

export default NotFoundPage
