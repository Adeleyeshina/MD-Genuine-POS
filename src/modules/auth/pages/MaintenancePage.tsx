import StatusPage from '@/components/shared/StatusPage'
import Image from '@/components/ui/Image'
import { useAuthStore } from '../stores/authStore'

const MaintenancePage = () => {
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
          skeletonClassName="min-h-75 rounded-[10px]"
        />
      }
      title="We are Under Maintenance"
      description="Sorry for any inconvenience caused, we have almost done. Will get back soon!"
      actionLabel={actionLabel}
      actionTo={homePath}
    />
  )
}

export default MaintenancePage
