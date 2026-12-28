import { Copy, Eye, EyeOff, Wand2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { ALL_PERMISSIONS } from '@/modules/auth'
import { useBusinessStore } from '@/modules/settings'
import { DEFAULT_STAFF_VALUES } from '../constants/staffData'
import { useStaffStore } from '../stores/staffStore'
import type { StaffFormValues, StaffMember } from '../types/staff'
import PermissionChecklist from './PermissionChecklist'

interface StaffFormModalProps {
  isOpen: boolean
  onClose: () => void
  editingUser?: StaffMember | null
}

const ROLE_OPTIONS = [
  { label: 'Staff', value: 'staff' },
  { label: 'Admin', value: 'admin' },
]

const STATUS_OPTIONS = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
]

const generateRandomPassword = (length = 12): string => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const lower = 'abcdefghijkmnpqrstuvwxyz'
  const digits = '23456789'
  const symbols = '!@#$%&*'
  const all = upper + lower + digits + symbols

  const bytes = new Uint32Array(length)
  crypto.getRandomValues(bytes)

  const chars = [
    upper[bytes[0] % upper.length],
    lower[bytes[1] % lower.length],
    digits[bytes[2] % digits.length],
    symbols[bytes[3] % symbols.length],
  ]

  for (let i = 4; i < length; i++) {
    chars.push(all[bytes[i] % all.length])
  }

  // Shuffle deterministically with remaining random bytes
  for (let i = chars.length - 1; i > 0; i--) {
    const j = bytes[i] % (i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }

  return chars.join('')
}

const StaffFormModal = ({
  isOpen,
  onClose,
  editingUser,
}: StaffFormModalProps) => {
  const addStaff = useStaffStore((s) => s.addStaff)
  const updateStaff = useStaffStore((s) => s.updateStaff)
  const branches = useBusinessStore((s) => s.branches)
  const liveBranchOptions = branches
    .filter((b) => b.isActive)
    .map((b) => ({ label: b.name, value: b.name }))
  const [showPassword, setShowPassword] = useState(false)
  const { copy } = useCopyToClipboard('Password copied to clipboard')

  const isEditing = Boolean(editingUser)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<StaffFormValues>({
    defaultValues: DEFAULT_STAFF_VALUES,
  })

  useEffect(() => {
    if (!isOpen) return
    if (editingUser) {
      reset({
        name: editingUser.name,
        email: editingUser.email,
        phone: editingUser.phone,
        password: '',
        role: editingUser.role,
        branch: editingUser.branch,
        status: editingUser.status,
        permissions: [...editingUser.permissions],
      })
    } else {
      reset(DEFAULT_STAFF_VALUES)
    }
  }, [isOpen, editingUser, reset])

  const selectedRole = useWatch({ control, name: 'role' })
  const permissions = useWatch({ control, name: 'permissions' })
  const currentPassword = useWatch({ control, name: 'password' })

  const handleGeneratePassword = () => {
    const pwd = generateRandomPassword()
    setValue('password', pwd, { shouldValidate: true })
    setShowPassword(true)
  }

  const handleCopyPassword = () => {
    if (!currentPassword) return
    void copy(currentPassword)
  }

  const onSubmit = (values: StaffFormValues) => {
    const cleanName = sanitizeInput(values.name)
    const cleanEmail = sanitizeInput(values.email)
    const cleanPhone = sanitizeInput(values.phone)

    const finalPermissions =
      values.role === 'admin' ? [...ALL_PERMISSIONS] : values.permissions

    if (isEditing && editingUser) {
      updateStaff(editingUser.id, {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: values.role,
        branch: values.branch,
        status: values.status,
        permissions: finalPermissions,
      })
      toast.success(`Updated "${cleanName}" and saved permissions`)
    } else {
      addStaff({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: values.role,
        branch: values.branch,
        status: values.status,
        permissions: finalPermissions,
      })
      toast.success(`User "${cleanName}" created successfully`)
    }

    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      title={isEditing ? `Edit User - ${editingUser?.name}` : 'Add User / Staff'}
      subtitle="Assign role and individual module permissions for this account."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="staff-form">
            {isEditing ? 'Save Changes' : 'Create User'}
          </Button>
        </>
      }
    >
      <form
        id="staff-form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
        noValidate
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Full Name"
            required
            placeholder="e.g. Jane Doe"
            error={errors.name?.message}
            {...register('name', {
              required: 'Full name is required',
              validate: validateSafeInput,
            })}
          />

          <Input
            label="Email Address"
            type="email"
            required
            placeholder="jane@mdgenuinepos.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email address is required',
              validate: validateSafeInput,
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Please enter a valid email address',
              },
            })}
          />

          <Input
            label="Phone Number"
            required
            placeholder="+234 800 000 0000"
            error={errors.phone?.message}
            {...register('phone', {
              required: 'Phone number is required',
              validate: validateSafeInput,
            })}
          />

          <Input
            label={isEditing ? 'New Password (Optional)' : 'Password'}
            type={showPassword ? 'text' : 'password'}
            required={!isEditing}
            placeholder={
              isEditing ? 'Leave blank to keep current' : 'Enter password'
            }
            error={errors.password?.message}
            labelAction={
              <div className="flex items-center gap-2">
                {currentPassword && (
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="inline-flex items-center gap-1 text-small font-medium text-grey-600 hover:text-grey-900 cursor-pointer"
                  >
                    <Copy className="size-3" />
                    Copy
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleGeneratePassword}
                  className="inline-flex items-center gap-1 text-small font-medium text-brand-primary hover:underline cursor-pointer"
                >
                  <Wand2 className="size-3" />
                  Generate
                </button>
              </div>
            }
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="text-grey-500 hover:text-grey-800 cursor-pointer flex items-center"
              >
                {showPassword ? (
                  <Eye className="size-4" />
                ) : (
                  <EyeOff className="size-4" />
                )}
              </button>
            }
            {...register('password', {
              required: isEditing ? false : 'Password is required',
              validate: (val) => (val ? validateSafeInput(val) : true),
            })}
          />

          <Select
            label="Role"
            required
            options={ROLE_OPTIONS}
            error={errors.role?.message}
            {...register('role', { required: 'Role is required' })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Assigned Branch"
              required
              options={liveBranchOptions}
              error={errors.branch?.message}
              {...register('branch', { required: 'Branch is required' })}
            />

            <Select
              label="Status"
              required
              options={STATUS_OPTIONS}
              error={errors.status?.message}
              {...register('status', { required: 'Status is required' })}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-secondary-soft">
          <h3 className="heading-5 text-grey-900">Individual Permissions</h3>
          <PermissionChecklist
            role={selectedRole}
            selectedPermissions={permissions}
            onChange={(next) => setValue('permissions', next)}
          />
        </div>
      </form>
    </Modal>
  )
}

export default StaffFormModal
