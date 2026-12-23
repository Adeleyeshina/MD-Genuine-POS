import { Info, PlusCircle } from 'lucide-react'
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from 'react-hook-form'
import AccordionCard from '@/components/shared/AccordionCard'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import RichTextEditor from '@/components/ui/RichTextEditor'
import Select from '@/components/ui/Select'
import { validateSafeInput } from '@/lib/sanitize'
import {
  BARCODE_SYMBOLOGY_OPTIONS,
  BRAND_OPTIONS,
  CATEGORY_OPTIONS,
  SELLING_TYPE_OPTIONS,
  STORE_OPTIONS,
  SUB_CATEGORY_OPTIONS,
  UNIT_OPTIONS,
  WAREHOUSE_OPTIONS,
} from '../constants/productOptions'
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
          <Select
            label="Warehouse"
            required
            options={WAREHOUSE_OPTIONS}
            error={errors.warehouse?.message}
            {...register('warehouse', { required: 'Warehouse is required' })}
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
          <Select
            label="Category"
            required
            options={CATEGORY_OPTIONS}
            error={errors.category?.message}
            labelAction={
              <button
                type="button"
                className="inline-flex items-center gap-1 text-small font-medium text-brand-primary hover:underline cursor-pointer"
              >
                <PlusCircle className="size-3.5" />
                Add New
              </button>
            }
            {...register('category', { required: 'Category is required' })}
          />
          <Select
            label="Sub Category"
            required
            options={SUB_CATEGORY_OPTIONS}
            error={errors.subCategory?.message}
            {...register('subCategory', {
              required: 'Sub category is required',
            })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Brand"
            required
            options={BRAND_OPTIONS}
            error={errors.brand?.message}
            {...register('brand', { required: 'Brand is required' })}
          />
          <Select
            label="Unit"
            required
            options={UNIT_OPTIONS}
            error={errors.unit?.message}
            {...register('unit', { required: 'Unit is required' })}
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
