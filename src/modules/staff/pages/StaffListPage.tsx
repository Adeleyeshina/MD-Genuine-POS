import { Edit, PlusCircle, Shield, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable, { type TableColumn } from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { ALL_PERMISSIONS, PermissionGate, ROLE_LABELS, type Role } from '@/modules/auth'
import StaffFormModal from '../components/StaffFormModal'
import { useStaffStore } from '../stores/staffStore'
import type { StaffMember, StaffStatus } from '../types/staff'

const StaffListPage = () => {
  const navigate = useNavigate()
  const staffList = useStaffStore((s) => s.staffList)
  const toggleStatus = useStaffStore((s) => s.toggleStatus)
  const deleteStaff = useStaffStore((s) => s.deleteStaff)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [roleFilter, setRoleFilter] = useState<'all' | Role>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | StaffStatus>('all')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<StaffMember | null>(null)
  const [deletingUser, setDeletingUser] = useState<StaffMember | null>(null)

  const filteredStaff = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return staffList.filter((member) => {
      if (roleFilter !== 'all' && member.role !== roleFilter) return false
      if (statusFilter !== 'all' && member.status !== statusFilter) return false
      if (!query) return true
      return (
        member.name.toLowerCase().includes(query) ||
        member.email.toLowerCase().includes(query) ||
        member.branch.toLowerCase().includes(query)
      )
    })
  }, [staffList, debouncedSearch, roleFilter, statusFilter])

  const handleOpenCreate = () => {
    setEditingUser(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (member: StaffMember) => {
    setEditingUser(member)
    setIsModalOpen(true)
  }

  const handleConfirmDelete = () => {
    if (!deletingUser) return
    deleteStaff(deletingUser.id)
    toast.success(`Removed "${deletingUser.name}"`)
    setDeletingUser(null)
  }

  const columns: Array<TableColumn<StaffMember>> = [
    {
      key: 'user',
      header: 'User',
      render: (member) => (
        <div className="flex items-center gap-3 min-w-48">
          <div className="size-9 rounded-control bg-primary-100 text-brand-primary font-bold text-large flex items-center justify-center shrink-0">
            {member.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-large font-semibold text-grey-900 truncate">
              {member.name}
            </p>
            <p className="text-small text-grey-500 truncate">{member.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (member) => (
        <span className="whitespace-nowrap">{member.phone}</span>
      ),
    },
    {
      key: 'branch',
      header: 'Branch',
      render: (member) => (
        <span className="whitespace-nowrap">{member.branch}</span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (member) => (
        <Badge variant={member.role === 'admin' ? 'primary' : 'secondary'}>
          {ROLE_LABELS[member.role]}
        </Badge>
      ),
    },
    {
      key: 'permissions',
      header: 'Permissions',
      render: (member) => (
        <Badge variant="neutral">
          {member.role === 'admin'
            ? `All (${ALL_PERMISSIONS.length})`
            : `${member.permissions.length} granted`}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (member) => (
        <button
          type="button"
          onClick={() => toggleStatus(member.id)}
          title="Click to toggle status"
          className="cursor-pointer"
        >
          <Badge variant={member.status === 'active' ? 'success' : 'danger'}>
            {member.status === 'active' ? 'Active' : 'Inactive'}
          </Badge>
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-right',
      render: (member) => (
        <div className="flex items-center justify-end gap-1.5">
          <PermissionGate permission="staff:manage">
            <button
              type="button"
              onClick={() => handleOpenEdit(member)}
              aria-label={`Edit ${member.name}`}
              title="Edit user & permissions"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer transition-colors"
            >
              <Edit className="size-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDeletingUser(member)}
              aria-label={`Delete ${member.name}`}
              title="Delete user"
              className="size-8 rounded-control border border-secondary-soft bg-brand-white text-grey-700 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
            >
              <Trash2 className="size-3.5" />
            </button>
          </PermissionGate>
        </div>
      ),
    },
  ]

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Users & Staff"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Users & Staff' },
        ]}
        showCollapseHeader
        actions={
          <>
            <PermissionGate permission="roles:manage">
              <Button
                variant="secondary"
                onClick={() => navigate('/staff/roles')}
                leftIcon={<Shield className="size-3.5" />}
              >
                Manage Permissions
              </Button>
            </PermissionGate>

            <PermissionGate permission="staff:manage">
              <Button
                onClick={handleOpenCreate}
                leftIcon={<PlusCircle className="size-3.5" />}
              >
                Add User
              </Button>
            </PermissionGate>
          </>
        }
      />

      <DataTable
        data={filteredStaff}
        columns={columns}
        keyExtractor={(m) => m.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, email, or branch..."
        toolbarActions={
          <>
            <select
              aria-label="Filter by role"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'all' | Role)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="staff">Staff</option>
            </select>

            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | StaffStatus)
              }
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </>
        }
      />

      <StaffFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingUser={editingUser}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingUser)}
        onClose={() => setDeletingUser(null)}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        description={`Are you sure you want to remove "${deletingUser?.name ?? ''}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
      />
    </div>
  )
}

export default StaffListPage
