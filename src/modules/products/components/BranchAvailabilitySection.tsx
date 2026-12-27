import { Store } from 'lucide-react'
import AccordionCard from '@/components/shared/AccordionCard'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'
import { useBusinessStore } from '@/modules/settings'

interface BranchAvailabilitySectionProps {
  availableInAllBranches: boolean
  selectedBranchIds: Array<string>
  onToggleAll: (value: boolean) => void
  onToggleBranch: (branchId: string) => void
}

const BranchAvailabilitySection = ({
  availableInAllBranches,
  selectedBranchIds,
  onToggleAll,
  onToggleBranch,
}: BranchAvailabilitySectionProps) => {
  const branches = useBusinessStore((s) => s.branches)
  const activeBranches = branches.filter((b) => b.isActive)

  return (
    <AccordionCard
      title="Branch Availability"
      icon={<Store className="size-4" />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-large font-semibold text-grey-900">
              Available in all branches
            </p>
            <p className="text-small text-grey-600">
              Turn off to restrict this product to specific branches only.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={availableInAllBranches}
            onClick={() => onToggleAll(!availableInAllBranches)}
            className={cn(
              'relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer',
              availableInAllBranches ? 'bg-brand-primary' : 'bg-grey-300',
            )}
          >
            <span
              className={cn(
                'size-4 rounded-full bg-brand-white transition-transform',
                availableInAllBranches ? 'translate-x-5' : 'translate-x-0.5',
              )}
            />
          </button>
        </div>

        {!availableInAllBranches && (
          <div className="flex flex-col gap-2 pt-3 border-t border-secondary-soft">
            <p className="text-small font-medium text-grey-700">
              Select branches where this product is sold:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeBranches.map((branch) => {
                const checked = selectedBranchIds.includes(branch.id)
                return (
                  <label
                    key={branch.id}
                    className={cn(
                      'flex items-center gap-3 rounded-control border p-3 cursor-pointer transition-colors',
                      checked
                        ? 'border-brand-primary bg-primary-100/50'
                        : 'border-secondary-soft bg-brand-white hover:bg-light-300',
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleBranch(branch.id)}
                      className="size-4 accent-brand-primary cursor-pointer shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-medium font-semibold text-grey-900 truncate">
                          {branch.name}
                        </span>
                        {branch.isDefault && (
                          <Badge variant="primary">Default</Badge>
                        )}
                      </div>
                      <span className="text-xsmall text-grey-500">
                        {branch.code}
                      </span>
                    </div>
                  </label>
                )
              })}
            </div>

            {selectedBranchIds.length === 0 && (
              <p className="text-small text-danger">
                Please select at least one branch.
              </p>
            )}
          </div>
        )}
      </div>
    </AccordionCard>
  )
}

export default BranchAvailabilitySection
