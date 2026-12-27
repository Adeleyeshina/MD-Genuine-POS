import { Eye, EyeOff, KeyRound, Lock } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@/components/shared/PageHeader'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { validateSafeInput } from '@/lib/sanitize'

interface ChangePasswordFormValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

const DEFAULT_VALUES: ChangePasswordFormValues = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

const ChangePasswordPage = () => {
  const navigate = useNavigate()
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    defaultValues: DEFAULT_VALUES,
  })

  const onSubmit = (data: ChangePasswordFormValues) => {
    if (data.currentPassword === data.newPassword) {
      toast.error('New password must be different from current password')
      return
    }
    toast.success('Password changed successfully')
    reset(DEFAULT_VALUES)
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Change Password"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Change Password' },
        ]}
        showCollapseHeader
      />

      <div className="w-full lg:max-w-lg rounded-card border border-secondary-soft bg-brand-white p-6">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-secondary-soft">
          <div className="size-10 rounded-control bg-primary-100 flex items-center justify-center shrink-0">
            <KeyRound className="size-5 text-brand-primary" />
          </div>
          <div>
            <h2 className="heading-6 text-grey-900">Update Your Password</h2>
            <p className="text-small text-grey-600">
              Use at least 8 characters with a mix of letters and numbers.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <Input
            label="Current Password"
            required
            type={showCurrent ? 'text' : 'password'}
            placeholder="Enter current password"
            leftIcon={<Lock className="size-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowCurrent((prev) => !prev)}
                aria-label={
                  showCurrent ? 'Hide current password' : 'Show current password'
                }
                className="text-grey-500 hover:text-grey-800 cursor-pointer"
              >
                {showCurrent ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            error={errors.currentPassword?.message}
            {...register('currentPassword', {
              required: 'Current password is required',
              validate: (val) => validateSafeInput(val),
            })}
          />

          <Input
            label="New Password"
            required
            type={showNew ? 'text' : 'password'}
            placeholder="Enter new password"
            leftIcon={<Lock className="size-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowNew((prev) => !prev)}
                aria-label={
                  showNew ? 'Hide new password' : 'Show new password'
                }
                className="text-grey-500 hover:text-grey-800 cursor-pointer"
              >
                {showNew ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            error={errors.newPassword?.message}
            {...register('newPassword', {
              required: 'New password is required',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters',
              },
              validate: (val) => validateSafeInput(val),
            })}
          />

          <Input
            label="Confirm New Password"
            required
            type={showConfirm ? 'text' : 'password'}
            placeholder="Re-enter new password"
            leftIcon={<Lock className="size-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={
                  showConfirm
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="text-grey-500 hover:text-grey-800 cursor-pointer"
              >
                {showConfirm ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            }
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Please confirm your new password',
              validate: (val, formValues) =>
                val === formValues.newPassword || 'Passwords do not match',
            })}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit">Change Password</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ChangePasswordPage
