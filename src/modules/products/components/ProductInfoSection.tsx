import { Info } from 'lucide-react'
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from 'react-hook-form'
import AccordionCard from '@/components/shared/AccordionCard'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Input from '@/components/ui/Input'
import RichTextEditor from '@/components/ui/RichTextEditor'
import Select from '@/components/ui/Select'
import { validateSafeInput } from '@/lib/sanitize'
import { useBusinessStore } from '@/modules/settings'
import {
  BARCODE_SYMBOLOGY_OPTIONS,
  SELLING_TYPE_OPTIONS,
  STORE_OPTIONS,
  WAREHOUSE_OPTIONS,
} from '../constants/productOptions'
import { useCatalogStore } from '../stores/catalogStore'
import type { CreateProductFormValues } from '../types/product'

interface ProductInfoSectionProps {
  register: UseFormRegister<CreateProductFormValues>
  control: Control<CreateProductFormValues>
  errors: FieldErrors<CreateProductFormValues>
  setValue: UseFormSetValue<CreateProductFormValues>
}

const generateCode = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')

const ProductInfoSection = ({
  register,
  control,
  errors,
  setValue,
}: ProductInfoSectionProps) => {
  const inlineCatalogCreate = useBusinessStore(
    (s) => s.features.inlineCatalogCreate,
  )
  const categories = useCatalogStore((s) => s.categories)
  const brands = useCatalogStore((s) => s.brands)
  const units = useCatalogStore((s) => s.units)

  const categoryOptions = categories
    .filter((c) => !c.isArchived && c.isActive && !c.parentName)
    .map((c) => ({ label: c.name, value: c.name }))

  const subCategoryOptions = categories
    .filter((c) => !c.isArchived && c.isActive && Boolean(c.parentName))
    .map((c) => ({ label: c.name, value: c.name }))

  const brandOptions = brands
    .filter((b) => !b.isArchived && b.isActive)
    .map((b) => ({ label: b.name, value: b.name }))

  const unitOptions = units
    .filter((u) => !u.isArchived && u.isActive)
    .map((u) => ({ label: `${u.name} (${u.shortName})`, value: u.shortName }))

  return (
    <AccordionCard
      title="Product Information"
      icon={<Info className="size-4" />}
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Store"
            required
            options={STORE_OPTIONS}
            error={errors.store?.message}
            {...register('store', { required: 'Store is required' })}
          />
          <Controller
            name="warehouse"
            control={control}
            rules={{ required: 'Warehouse is required' }}
            render={({ field }) => (
              <CreatableSelect
                label="Warehouse"
                required
                options={WAREHOUSE_OPTIONS}
                value={field.value}
                onChange={field.onChange}
                allowCreate={false}
                placeholder="Select warehouse"
                error={errors.warehouse?.message}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Product Name"
            required
            error={errors.name?.message}
            {...register('name', {
              required: 'Product name is required',
              validate: validateSafeInput,
              onChange: (e) => {
                setValue('slug', toSlug(e.target.value), {
                  shouldValidate: false,
                })
              },
            })}
          />
          <Input
            label="Slug"
            required
            error={errors.slug?.message}
            {...register('slug', {
              required: 'Slug is required',
              validate: validateSafeInput,
            })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="SKU"
            required
            error={errors.sku?.message}
            rightIcon={
              <Button
                size="sm"
                className="h-6.5 px-2.5 text-small"
                onClick={() =>
                  setValue('sku', generateCode('SKU'), { shouldValidate: true })
                }
              >
                Generate
              </Button>
            }
            {...register('sku', {
              required: 'SKU is required',
              validate: validateSafeInput,
            })}
          />
          <Select
            label="Selling Type"
            required
            options={SELLING_TYPE_OPTIONS}
            error={errors.sellingType?.message}
            {...register('sellingType', {
              required: 'Selling type is required',
            })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="category"
            control={control}
            rules={{ required: 'Category is required' }}
            render={({ field }) => (
              <CreatableSelect
                label="Category"
                required
                options={categoryOptions}
                value={field.value}
                onChange={field.onChange}
                allowCreate={inlineCatalogCreate}
                placeholder="Select or type category"
                error={errors.category?.message}
              />
            )}
          />
          <Controller
            name="subCategory"
            control={control}
            rules={{ required: 'Sub category is required' }}
            render={({ field }) => (
              <CreatableSelect
                label="Sub Category"
                required
                options={subCategoryOptions}
                value={field.value}
                onChange={field.onChange}
                allowCreate={inlineCatalogCreate}
                placeholder="Select or type sub category"
                error={errors.subCategory?.message}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="brand"
            control={control}
            rules={{ required: 'Brand is required' }}
            render={({ field }) => (
              <CreatableSelect
                label="Brand"
                required
                options={brandOptions}
                value={field.value}
                onChange={field.onChange}
                allowCreate={inlineCatalogCreate}
                placeholder="Select or type brand"
                error={errors.brand?.message}
              />
            )}
          />
          <Controller
            name="unit"
            control={control}
            rules={{ required: 'Unit is required' }}
            render={({ field }) => (
              <CreatableSelect
                label="Unit"
                required
                options={unitOptions}
                value={field.value}
                onChange={field.onChange}
                allowCreate={inlineCatalogCreate}
                placeholder="Select or type unit"
                error={errors.unit?.message}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            label="Item Code"
            required
            error={errors.itemCode?.message}
            rightIcon={
              <Button
                size="sm"
                className="h-6.5 px-2.5 text-small"
                onClick={() =>
                  setValue('itemCode', generateCode('ITM'), {
                    shouldValidate: true,
                  })
                }
              >
                Generate
              </Button>
            }
            {...register('itemCode', {
              required: 'Item code is required',
              validate: validateSafeInput,
            })}
          />
          <Select
            label="Barcode Symbology"
            required
            options={BARCODE_SYMBOLOGY_OPTIONS}
            error={errors.barcodeSymbology?.message}
            {...register('barcodeSymbology', {
              required: 'Barcode symbology is required',
            })}
          />
        </div>

        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <RichTextEditor
              label="Description"
              placeholder="Type your message"
              hint="Maximum 60 Words"
              value={field.value}
              onChange={field.onChange}
              error={errors.description?.message}
            />
          )}
        />
      </div>
    </AccordionCard>
  )
}

export default ProductInfoSection
