import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { useCatalogStore } from '../stores/catalogStore'
import type { Category } from '../types/catalog'

interface CategoryFormValues {
  name: string
  slug: string
  parentName: string
  isActive: boolean
}

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')

interface CategoryFormContentProps {
  category?: Category | null
  onClose: () => void
}

const CategoryFormContent = ({
  category,
  onClose,
}: CategoryFormContentProps) => {
  const isEditMode = Boolean(category)
  const categories = useCatalogStore((s) => s.categories)
  const addCategory = useCatalogStore((s) => s.addCategory)
  const updateCategory = useCatalogStore((s) => s.updateCategory)

  const parentOptions = categories
    .filter((c) => !c.isArchived && c.id !== category?.id)
    .map((c) => ({ label: c.name, value: c.name }))

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    defaultValues: category
      ? {
          name: category.name,
          slug: category.slug,
          parentName: category.parentName ?? '',
          isActive: category.isActive,
        }
      : { name: '', slug: '', parentName: '', isActive: true },
  })

  const onSubmit = (data: CategoryFormValues) => {
    const cleanName = sanitizeInput(data.name)
    const payload = {
      name: cleanName,
      slug: sanitizeInput(data.slug) || toSlug(cleanName),
      parentName: data.parentName ? sanitizeInput(data.parentName) : undefined,
      isActive: data.isActive,
    }
    if (isEditMode && category) {
      updateCategory(category.id, payload)
      toast.success(`Updated category "${payload.name}"`)
    } else {
      addCategory(payload)
      toast.success(`Added category "${payload.name}"`)
    }
    onClose()
  }

  return (
    <form
      id="category-form"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <Input
        label="Category Name"
        required
        placeholder="e.g. Cables"
        error={errors.name?.message}
        {...register('name', {
          required: 'Category name is required',
          validate: validateSafeInput,
          onChange: (e) => {
            setValue('slug', toSlug(e.target.value), { shouldValidate: false })
          },
        })}
      />

      <Input
        label="Slug"
        required
        placeholder="e.g. cables"
        error={errors.slug?.message}
        {...register('slug', {
          required: 'Slug is required',
          validate: validateSafeInput,
        })}
      />

      <Controller
        name="parentName"
        control={control}
        render={({ field }) => (
          <CreatableSelect
            label="Parent Category (Optional)"
            options={parentOptions}
            value={field.value}
            onChange={field.onChange}
            allowCreate={false}
            placeholder="None (Top-level category)"
          />
        )}
      />

      <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
        <input
          type="checkbox"
          className="size-4 accent-brand-primary cursor-pointer"
          {...register('isActive')}
        />
        Active category
      </label>
    </form>
  )
}

interface CategoryFormModalProps {
  isOpen: boolean
  category?: Category | null
  onClose: () => void
}

const CategoryFormModal = ({
  isOpen,
  category,
  onClose,
}: CategoryFormModalProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={category ? 'Edit Category' : 'Add Category'}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" form="category-form">
          {category ? 'Save Changes' : 'Add Category'}
        </Button>
      </>
    }
  >
    <CategoryFormContent
      key={category?.id ?? 'create'}
      category={category}
      onClose={onClose}
    />
  </Modal>
)

export default CategoryFormModal
