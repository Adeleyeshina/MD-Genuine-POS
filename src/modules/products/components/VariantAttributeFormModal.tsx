import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import MultiSelect from '@/components/ui/MultiSelect'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { CATEGORY_OPTIONS } from '../constants/productOptions'
import { useCatalogStore } from '../stores/catalogStore'
import type { VariantAttribute } from '../types/catalog'

interface VariantAttributeFormValues {
  name: string
  category: string
  values: Array<string>
  isActive: boolean
}

interface VariantAttributeFormContentProps {
  attribute?: VariantAttribute | null
  onClose: () => void
}

const VariantAttributeFormContent = ({
  attribute,
  onClose,
}: VariantAttributeFormContentProps) => {
  const isEditMode = Boolean(attribute)
  const addVariantAttribute = useCatalogStore((s) => s.addVariantAttribute)
  const updateVariantAttribute = useCatalogStore(
    (s) => s.updateVariantAttribute,
  )

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<VariantAttributeFormValues>({
    defaultValues: attribute
      ? {
          name: attribute.name,
          category: attribute.category,
          values: attribute.values,
          isActive: attribute.isActive,
        }
      : { name: '', category: '', values: [], isActive: true },
  })

  const onSubmit = (data: VariantAttributeFormValues) => {
    const payload = {
      name: sanitizeInput(data.name),
      category: sanitizeInput(data.category),
      values: data.values.map((v) => sanitizeInput(v)).filter(Boolean),
      isActive: data.isActive,
    }
    if (isEditMode && attribute) {
      updateVariantAttribute(attribute.id, payload)
      toast.success(`Updated attribute "${payload.name}"`)
    } else {
      addVariantAttribute(payload)
      toast.success(`Added attribute "${payload.name}"`)
    }
    onClose()
  }

  return (
    <form
      id="variant-attribute-form"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <Input
        label="Attribute Name"
        required
        placeholder="e.g. Gauge, Colour, Wattage"
        error={errors.name?.message}
        {...register('name', {
          required: 'Attribute name is required',
          validate: validateSafeInput,
        })}
      />

      <Controller
        name="category"
        control={control}
        rules={{ required: 'Category is required' }}
        render={({ field }) => (
          <CreatableSelect
            label="Category"
            required
            options={CATEGORY_OPTIONS}
            value={field.value}
            onChange={field.onChange}
            allowCreate
            placeholder="Select or type category"
            error={errors.category?.message}
          />
        )}
      />

      <Controller
        name="values"
        control={control}
        rules={{
          validate: (val) =>
            val.length > 0 || 'Add at least one attribute value',
        }}
        render={({ field }) => (
          <MultiSelect
            label="Values"
            required
            options={field.value.map((v) => ({ label: v, value: v }))}
            value={field.value}
            onChange={field.onChange}
            allowCreate
            placeholder="Type values like 1.5mm, 2.5mm and press Enter"
            error={errors.values?.message}
          />
        )}
      />

      <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
        <input
          type="checkbox"
          className="size-4 accent-brand-primary cursor-pointer"
          {...register('isActive')}
        />
        Active attribute
      </label>
    </form>
  )
}

interface VariantAttributeFormModalProps {
  isOpen: boolean
  attribute?: VariantAttribute | null
  onClose: () => void
}

const VariantAttributeFormModal = ({
  isOpen,
  attribute,
  onClose,
}: VariantAttributeFormModalProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={attribute ? 'Edit Variant Attribute' : 'Add Variant Attribute'}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" form="variant-attribute-form">
          {attribute ? 'Save Changes' : 'Add Attribute'}
        </Button>
      </>
    }
  >
    <VariantAttributeFormContent
      key={attribute?.id ?? 'create'}
      attribute={attribute}
      onClose={onClose}
    />
  </Modal>
)

export default VariantAttributeFormModal
