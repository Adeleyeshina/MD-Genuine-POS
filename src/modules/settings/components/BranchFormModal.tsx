import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import FileDropzone from '@/components/shared/FileDropzone'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { useBusinessStore } from '../stores/businessStore'
import type { Branch } from '../types/business'

interface BranchFormValues {
  name: string
  code: string
  phone: string
  address: string
  isDefault: boolean
  isActive: boolean
}

const DEFAULT_BRANCH_VALUES: BranchFormValues = {
  name: '',
  code: '',
  phone: '',
  address: '',
  isDefault: false,
  isActive: true,
}

interface BranchFormContentProps {
  branch?: Branch | null
  onClose: () => void
}

const BranchFormContent = ({ branch, onClose }: BranchFormContentProps) => {
  const isEditMode = Boolean(branch)
  const addBranch = useBusinessStore((s) => s.addBranch)
  const updateBranch = useBusinessStore((s) => s.updateBranch)
  const [imagePreview, setImagePreview] = useState<string | undefined>(
    branch?.image,
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BranchFormValues>({
    defaultValues: branch
      ? {
          name: branch.name,
          code: branch.code,
          phone: branch.phone,
          address: branch.address,
          isDefault: branch.isDefault,
          isActive: branch.isActive,
        }
      : DEFAULT_BRANCH_VALUES,
  })

  const onSubmit = (data: BranchFormValues) => {
    const payload = {
      name: sanitizeInput(data.name),
      code: sanitizeInput(data.code).toUpperCase(),
      phone: sanitizeInput(data.phone),
      address: sanitizeInput(data.address),
      image: imagePreview,
      isDefault: data.isDefault,
      isActive: data.isActive,
    }

    if (isEditMode && branch) {
      updateBranch(branch.id, payload)
      toast.success(`Updated branch "${payload.name}"`)
    } else {
      addBranch(payload)
      toast.success(`Added branch "${payload.name}"`)
    }
    onClose()
  }

  const handleImageSelect = (files: Array<File>) => {
    const file = files[0]
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file')
      return
    }
    setImagePreview(URL.createObjectURL(file))
  }

  return (
    <form
      id="branch-form"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <div className="flex flex-col gap-2">
        <span className="text-medium font-medium text-grey-900">
          Branch Image
        </span>
        {imagePreview ? (
          <div className="relative size-24 rounded-card border border-secondary-soft bg-light-500 p-1.5 overflow-hidden">
            <Image
              src={imagePreview}
              alt="Branch preview"
              containerClassName="size-full rounded-md"
              className="size-full object-cover rounded-md"
            />
            <button
              type="button"
              onClick={() => setImagePreview(undefined)}
              className="absolute bottom-1 left-1 right-1 rounded-sm bg-brand-secondary/90 py-0.5 text-xsmall font-medium text-brand-white cursor-pointer"
            >
              Remove
            </button>
          </div>
        ) : (
          <FileDropzone
            accept="image/png,image/jpeg,image/webp"
            maxSizeMB={5}
            onFilesSelected={handleImageSelect}
            title="Drag & drop branch image, or click to browse"
            subtitle="PNG, JPG, or WebP (max 5MB)"
            className="p-4"
          />
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Branch Name"
          required
          placeholder="e.g. Ikeja Main Store"
          error={errors.name?.message}
          {...register('name', {
            required: 'Branch name is required',
            validate: (val) => validateSafeInput(val),
          })}
        />

        <Input
          label="Branch Code"
          required
          placeholder="e.g. BR-004"
          error={errors.code?.message}
          {...register('code', {
            required: 'Branch code is required',
            validate: (val) => validateSafeInput(val),
          })}
        />
      </div>

      <Input
        label="Phone Number"
        required
        placeholder="e.g. +234 800 000 0000"
        error={errors.phone?.message}
        {...register('phone', {
          required: 'Phone number is required',
          validate: (val) => validateSafeInput(val),
        })}
      />

      <Input
        label="Address"
        required
        placeholder="Enter branch address"
        error={errors.address?.message}
        {...register('address', {
          required: 'Address is required',
          validate: (val) => validateSafeInput(val),
        })}
      />

      <div className="flex flex-wrap items-center gap-5 pt-1">
        <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
          <input
            type="checkbox"
            className="size-4 accent-brand-primary cursor-pointer"
            {...register('isActive')}
          />
          Active branch
        </label>

        <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
          <input
            type="checkbox"
            className="size-4 accent-brand-primary cursor-pointer"
            {...register('isDefault')}
          />
          Set as default branch
        </label>
      </div>
    </form>
  )
}

interface BranchFormModalProps {
  isOpen: boolean
  branch?: Branch | null
  onClose: () => void
}

const BranchFormModal = ({ isOpen, branch, onClose }: BranchFormModalProps) => {
  const isEditMode = Boolean(branch)

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Edit Branch' : 'Add Branch'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="branch-form">
            {isEditMode ? 'Save Changes' : 'Add Branch'}
          </Button>
        </>
      }
    >
      <BranchFormContent
        key={branch?.id ?? 'create'}
        branch={branch}
        onClose={onClose}
      />
    </Modal>
  )
}

export default BranchFormModal
