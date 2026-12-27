import { Edit, Power, Star, Store } from 'lucide-react'
import type { TableColumn } from '@/components/shared/DataTable'
import Badge from '@/components/ui/Badge'
import Image from '@/components/ui/Image'
import type { Branch } from '../types/business'

interface BranchColumnsActions {
  onEdit: (branch: Branch) => void
  onToggleStatus: (branch: Branch) => void
  onSetDefault: (branch: Branch) => void
}

export function getBranchColumns({
  onEdit,
  onToggleStatus,
  onSetDefault,
}: BranchColumnsActions): Array<TableColumn<Branch>> {
  return [
    {
      key: 'name',
      header: 'Branch Name',
      render: (item) => (
        <div className="flex items-center gap-2.5 min-w-44">
          <div className="size-9 rounded-control bg-primary-100 text-brand-primary flex items-center justify-center shrink-0 overflow-hidden">
            {item.image ? (
              <Image
                src={item.image}
                alt={item.name}
                containerClassName="size-full"
                className="size-full object-cover"
              />
            ) : (
              <Store className="size-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-large font-semibold text-grey-900 truncate">
                {item.name}
              </span>
              {item.isDefault && <Badge variant="primary">Default</Badge>}
            </div>
            <span className="text-xsmall text-grey-500">{item.code}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (item) => (
        <span className="text-grey-700 whitespace-nowrap">{item.phone}</span>
      ),
    },
    {
      key: 'address',
      header: 'Address',
      render: (item) => (
        <span className="text-grey-600 line-clamp-1 min-w-44">
          {item.address}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <Badge variant={item.isActive ? 'success' : 'neutral'}>
          {item.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      stickyRight: true,
      className: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-1.5">
          {!item.isDefault && item.isActive && (
            <button
              type="button"
              onClick={() => onSetDefault(item)}
              aria-label={`Set ${item.name} as default`}
              title="Set as default branch"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
            >
              <Star className="size-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`Edit ${item.name}`}
            title="Edit branch"
            className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
          >
            <Edit className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onToggleStatus(item)}
            aria-label={
              item.isActive
                ? `Deactivate ${item.name}`
                : `Activate ${item.name}`
            }
            title={item.isActive ? 'Deactivate branch' : 'Activate branch'}
            className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
          >
            <Power className="size-3.5" />
          </button>
        </div>
      ),
    },
  ]
}
