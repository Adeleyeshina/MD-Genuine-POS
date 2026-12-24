import { ArrowLeft, Save } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@/components/shared/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { ALL_PERMISSIONS, ROLE_LABELS, type Permission } from '@/modules/auth'
import { useUiStore } from '@/stores/uiStore'
import PermissionChecklist from '../components/PermissionChecklist'
import { useStaffStore } from '../stores/staffStore'

const RolesPermissionsPage = () => {
  const navigate = useNavigate()
  const staffList = useStaffStore((s) => s.staffList)
  const updatePermissions = useStaffStore((s) => s.updatePermissions)
  const isHeaderCollapsed = useUiStore((s) => s.isHeaderCollapsed)

  const [selectedUserId, setSelectedUserId] = useState<string>(
    () => staffList[0]?.id ?? '',
  )

  const selectedUser =
    staffList.find((u) => u.id === selectedUserId) ?? staffList[0]

  const [draftPermissions, setDraftPermissions] = useState<Array<Permission>>(
    () => selectedUser?.permissions ?? [],
  )

  const handleSelectUser = (id: string) => {
    setSelectedUserId(id)
    const found = staffList.find((u) => u.id === id)
    setDraftPermissions(found ? [...found.permissions] : [])
  }

  const handleSave = () => {
    if (!selectedUser) return
    updatePermissions(selectedUser.id, draftPermissions)
    toast.success(`Permissions updated for ${selectedUser.name}`)
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Roles & Individual Permissions"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Users & Staff', to: '/staff' },
          { label: 'Permissions' },
        ]}
        showCollapseHeader
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate('/staff')}
              leftIcon={<ArrowLeft className="size-3.5" />}
            >
              Back to Users
            </Button>
            {selectedUser && selectedUser.role !== 'admin' && (
              <Button
                onClick={handleSave}
                leftIcon={<Save className="size-3.5" />}
              >
                Save Permissions
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: User Selector List */}
        <aside
          className={cn(
            'lg:col-span-4 rounded-control border border-secondary-soft bg-brand-white overflow-hidden lg:sticky lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto',
            isHeaderCollapsed ? 'lg:top-6' : 'lg:top-22',
          )}
        >
          <div className="px-4 py-3 border-b border-secondary-soft bg-light-500">
            <h2 className="heading-5 text-grey-900">Select User</h2>
            <p className="text-small text-grey-500">
              Choose a staff member to grant or revoke permissions
            </p>
          </div>

          <div className="divide-y divide-secondary-soft">
            {staffList.map((member) => {
              const isSelected = selectedUser?.id === member.id
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleSelectUser(member.id)}
                  className={cn(
                    'w-full text-left px-4 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors',
                    isSelected
                      ? 'bg-primary-100/70'
                      : 'hover:bg-light-500',
                  )}
                >
                  <div className="min-w-0">
                    <p
                      className={cn(
                        'text-large font-semibold truncate',
                        isSelected ? 'text-brand-primary' : 'text-grey-900',
                      )}
                    >
                      {member.name}
                    </p>
                    <p className="text-small text-grey-500 truncate">
                      {member.email}
                    </p>
                  </div>

                  <Badge
                    variant={member.role === 'admin' ? 'primary' : 'secondary'}
                  >
                    {member.role === 'admin'
                      ? `${ROLE_LABELS.admin} (${ALL_PERMISSIONS.length})`
                      : `${member.permissions.length} perms`}
                  </Badge>
                </button>
              )
            })}
          </div>
        </aside>

        {/* Right: Permission Checklist */}
        <section className="lg:col-span-8 rounded-control border border-secondary-soft bg-brand-white p-5 flex flex-col gap-4">
          {selectedUser ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-secondary-soft">
                <div>
                  <h2 className="heading-5 text-grey-900">
                    {selectedUser.name}
                  </h2>
                  <p className="text-medium text-grey-600">
                    {selectedUser.branch} - {ROLE_LABELS[selectedUser.role]}
                  </p>
                </div>

                {selectedUser.role !== 'admin' && (
                  <Button
                    size="sm"
                    onClick={handleSave}
                    leftIcon={<Save className="size-3.5" />}
                  >
                    Save Permissions
                  </Button>
                )}
              </div>

              <PermissionChecklist
                role={selectedUser.role}
                selectedPermissions={draftPermissions}
                onChange={setDraftPermissions}
              />
            </>
          ) : (
            <p className="text-large text-grey-500">No users available.</p>
          )}
        </section>
      </div>
    </div>
  )
}

export default RolesPermissionsPage
