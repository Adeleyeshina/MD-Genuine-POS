import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import FileDropzone from '@/components/shared/FileDropzone'
import Button from '@/components/ui/Button'
import Image from '@/components/ui/Image'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { useCatalogStore } from '../stores/catalogStore'
import type { Brand } from '../types/catalog'

interface BrandFormValues {
  name: string
  isActive: boolean
}

interface BrandFormContentProps {
  brand?: Brand | null
  onClose: () => void
}

const BrandFormContent = ({ brand, onClose }: BrandFormContentProps) => {
  const isEditMode = Boolean(brand)
  const addBrand = useCatalogStore((s) => s.addBrand)
  const updateBrand = useCatalogStore((s) => s.updateBrand)
  const [logoPreview, setLogoPreview] = useState<string | undefined>(
    brand?.logo,
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BrandFormValues>({
    defaultValues: brand
      ? { name: brand.name, isActive: brand.isActive }
      : { name: '', isActive: true },
  })

  const onSubmit = (data: BrandFormValues) => {
    const cleanName = sanitizeInput(data.name)
    if (isEditMode && brand) {
      updateBrand(brand.id, {
        name: cleanName,
        logo: logoPreview,
        isActive: data.isActive,
      })
      toast.success(`Updated brand "${cleanName}"`)
    } else {
      addBrand({ name: cleanName, logo: logoPreview, isActive: data.isActive })
      toast.success(`Added brand "${cleanName}"`)
    }
    onClose()
  }

  return (
    <form
      id="brand-form"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <div className="flex flex-col gap-2">
        <span className="text-medium font-medium text-grey-900">
          Brand Logo
        </span>
        {logoPreview ? (
          <div className="relative size-24 rounded-card border border-secondary-soft bg-light-500 p-1.5 overflow-hidden">
            <Image
              src={logoPreview}
              alt="Brand logo preview"
              containerClassName="size-full rounded-md"
              className="size-full object-contain rounded-md"
            />
            <button
              type="button"
              onClick={() => setLogoPreview(undefined)}
              className="absolute bottom-1 left-1 right-1 rounded-sm bg-brand-secondary/90 py-0.5 text-xsmall font-medium text-brand-white cursor-pointer"
            >
              Remove
            </button>
          </div>
        ) : (
          <FileDropzone
            accept="image/png,image/jpeg,image/webp"
            maxSizeMB={5}
            onFilesSelected={(files) => {
              const file = files[0]
              if (file) setLogoPreview(URL.createObjectURL(file))
            }}
            title="Upload logo or drop here"
            subtitle="PNG, JPG, or WebP (max 5MB)"
            className="p-4"
          />
        )}
      </div>

      <Input
        label="Brand Name"
        required
        placeholder="e.g. Schneider Electric"
        error={errors.name?.message}
        {...register('name', {
          required: 'Brand name is required',
          validate: validateSafeInput,
        })}
      />

      <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
        <input
          type="checkbox"
          className="size-4 accent-brand-primary cursor-pointer"
          {...register('isActive')}
        />
        Active brand
      </label>
    </form>
  )
}

interface BrandFormModalProps {
  isOpen: boolean
  brand?: Brand | null
  onClose: () => void
}

const BrandFormModal = ({ isOpen, brand, onClose }: BrandFormModalProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={brand ? 'Edit Brand' : 'Add Brand'}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" form="brand-form">
          {brand ? 'Save Changes' : 'Add Brand'}
        </Button>
      </>
    }
  >
    <BrandFormContent
      key={brand?.id ?? 'create'}
      brand={brand}
      onClose={onClose}
    />
  </Modal>
)

export default BrandFormModal
