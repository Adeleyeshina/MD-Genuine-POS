import { PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import Button from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import BranchFormModal from '../components/BranchFormModal'
import { getBranchColumns } from '../components/branchColumns'
import { useBusinessStore } from '../stores/businessStore'
import type { Branch } from '../types/business'

const BranchesPage = () => {
  const branches = useBusinessStore((s) => s.branches)
  const toggleBranchStatus = useBusinessStore((s) => s.toggleBranchStatus)
  const setDefaultBranch = useBusinessStore((s) => s.setDefaultBranch)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [statusFilter, setStatusFilter] = useState('all')
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null)
  const [togglingBranch, setTogglingBranch] = useState<Branch | null>(null)
  const branchModal = useDisclosure()

  const filteredBranches = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return branches.filter((branch) => {
      if (statusFilter === 'active' && !branch.isActive) return false
      if (statusFilter === 'inactive' && branch.isActive) return false
      if (!query) return true
      return (
        branch.name.toLowerCase().includes(query) ||
        branch.code.toLowerCase().includes(query) ||
        branch.address.toLowerCase().includes(query)
      )
    })
  }, [branches, debouncedSearch, statusFilter])

  const handleOpenCreate = () => {
    setEditingBranch(null)
    branchModal.open()
  }

  const handleConfirmToggle = () => {
    if (!togglingBranch) return
    toggleBranchStatus(togglingBranch.id)
    toast.success(
      `${togglingBranch.name} ${togglingBranch.isActive ? 'deactivated' : 'activated'}`,
    )
    setTogglingBranch(null)
  }

  const columns = useMemo(
    () =>
      getBranchColumns({
        onEdit: (branch) => {
          setEditingBranch(branch)
          branchModal.open()
        },
        onToggleStatus: setTogglingBranch,
        onSetDefault: (branch) => {
          setDefaultBranch(branch.id)
          toast.success(`${branch.name} set as default branch`)
        },
      }),
    [branchModal, setDefaultBranch],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Stores & Branches"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Stores & Branches' },
        ]}
        showCollapseHeader
        actions={
          <Button
            onClick={handleOpenCreate}
            leftIcon={<PlusCircle className="size-3.5" />}
          >
            Add Branch
          </Button>
        }
      />

      <DataTable
        data={filteredBranches}
        columns={columns}
        keyExtractor={(b) => b.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search branches"
        toolbarActions={
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        }
      />

      <BranchFormModal
        isOpen={branchModal.isOpen}
        branch={editingBranch}
        onClose={branchModal.close}
      />

      <ConfirmDialog
        isOpen={Boolean(togglingBranch)}
        onClose={() => setTogglingBranch(null)}
        onConfirm={handleConfirmToggle}
        title={
          togglingBranch?.isActive ? 'Deactivate Branch' : 'Activate Branch'
        }
        description={
          togglingBranch?.isActive
            ? `Are you sure you want to deactivate "${togglingBranch.name}"? Staff will not be able to select it for new sales.`
            : `Reactivate "${togglingBranch?.name ?? ''}" for daily operations?`
        }
        confirmLabel={
          togglingBranch?.isActive ? 'Yes, Deactivate' : 'Yes, Activate'
        }
      />
    </div>
  )
}

export default BranchesPage
