import { ShieldCheck } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import {
  ALL_PERMISSIONS,
  STAFF_PERMISSION_PRESETS,
  type Permission,
  type Role,
} from '@/modules/auth'
import { PERMISSION_GROUPS } from '../constants/staffData'

interface PermissionChecklistProps {
  role: Role
  selectedPermissions: Array<Permission>
  onChange: (permissions: Array<Permission>) => void
}

const PermissionChecklist = ({
  role,
  selectedPermissions,
  onChange,
}: PermissionChecklistProps) => {
  if (role === 'admin') {
    return (
      <div className="rounded-card border border-primary-300 bg-primary-100/60 p-4 flex items-center gap-3">
        <span className="size-9 rounded-control bg-brand-primary text-brand-white flex items-center justify-center shrink-0">
          <ShieldCheck className="size-5" />
        </span>
        <div>
          <p className="text-large font-semibold text-grey-900">
            Admin - Full System Access
          </p>
          <p className="text-medium text-grey-600">
            Admin users automatically have all {ALL_PERMISSIONS.length}{' '}
            permissions across every module.
          </p>
        </div>
      </div>
    )
  }

  const togglePermission = (perm: Permission) => {
    if (selectedPermissions.includes(perm)) {
      onChange(selectedPermissions.filter((p) => p !== perm))
    } else {
      onChange([...selectedPermissions, perm])
    }
  }

  const toggleGroup = (groupPerms: Array<Permission>) => {
    const allSelected = groupPerms.every((p) => selectedPermissions.includes(p))
    if (allSelected) {
      onChange(selectedPermissions.filter((p) => !groupPerms.includes(p)))
    } else {
      const merged = new Set([...selectedPermissions, ...groupPerms])
      onChange(Array.from(merged))
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {/* Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-control bg-light-500 border border-secondary-soft p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-small font-semibold text-grey-700 mr-1">
            Quick Presets:
          </span>
          {(
            Object.keys(STAFF_PERMISSION_PRESETS) as Array<
              keyof typeof STAFF_PERMISSION_PRESETS
            >
          ).map((key) => (
            <Button
              key={key}
              size="sm"
              variant="outline"
              onClick={() => onChange([...STAFF_PERMISSION_PRESETS[key].permissions])}
              className="h-7 px-2.5 text-small"
            >
              {STAFF_PERMISSION_PRESETS[key].label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <Badge variant="primary">
            {selectedPermissions.length} / {ALL_PERMISSIONS.length} selected
          </Badge>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onChange([...ALL_PERMISSIONS])}
            className="h-7 px-2 text-small"
          >
            All
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onChange([])}
            className="h-7 px-2 text-small text-danger hover:bg-danger-soft"
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Grouped Checkboxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {PERMISSION_GROUPS.map((group) => {
          const groupKeys = group.items.map((i) => i.key)
          const allChecked = groupKeys.every((k) =>
            selectedPermissions.includes(k),
          )

          return (
            <div
              key={group.title}
              className="rounded-control border border-secondary-soft bg-brand-white p-3.5 flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-secondary-soft">
                <span className="text-large font-semibold text-grey-900">
                  {group.title}
                </span>
                <button
                  type="button"
                  onClick={() => toggleGroup(groupKeys)}
                  className="text-small font-medium text-brand-primary hover:underline cursor-pointer"
                >
                  {allChecked ? 'Unselect all' : 'Select all'}
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {group.items.map((item) => {
                  const checked = selectedPermissions.includes(item.key)
                  return (
                    <label
                      key={item.key}
                      className="inline-flex items-center gap-2 cursor-pointer text-medium text-grey-700 hover:text-grey-900"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => togglePermission(item.key)}
                        className="accent-brand-primary size-4 rounded-control cursor-pointer shrink-0"
                      />
                      <span>{item.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default PermissionChecklist
