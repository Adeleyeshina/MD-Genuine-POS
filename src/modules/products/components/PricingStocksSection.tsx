import { LifeBuoy } from 'lucide-react'
import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
} from 'react-hook-form'
import AccordionCard from '@/components/shared/AccordionCard'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { validateSafeInput } from '@/lib/sanitize'
import { useBusinessStore } from '@/modules/settings'
import {
  DISCOUNT_TYPE_OPTIONS,
  TAX_TYPE_OPTIONS,
} from '../constants/productOptions'
import type { CreateProductFormValues } from '../types/product'

interface PricingStocksSectionProps {
  register: UseFormRegister<CreateProductFormValues>
  errors: FieldErrors<CreateProductFormValues>
  watch: UseFormWatch<CreateProductFormValues>
  isEditMode?: boolean
}

const PricingStocksSection = ({
  register,
  errors,
  watch,
  isEditMode = false,
}: PricingStocksSectionProps) => {
  const productType = watch('productType')
  const enableWholesale = useBusinessStore(
    (s) => s.features.enableWholesale,
  )
  const enableSerialTracking = useBusinessStore(
    (s) => s.features.enableSerialTracking,
  )

  return (
    <AccordionCard
      title="Pricing & Stocks"
      icon={<LifeBuoy className="size-4" />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-large font-medium text-grey-900">
            Product Type <span className="text-danger">*</span>
          </span>
          <div className="flex flex-wrap items-center gap-5">
            <label className="inline-flex items-center gap-2 cursor-pointer text-large text-grey-600">
              <input
                type="radio"
                value="single"
                className="accent-brand-primary size-4 cursor-pointer"
                {...register('productType')}
              />
              <span
                className={
                  productType === 'single'
                    ? 'text-grey-900 font-medium'
                    : 'text-grey-600'
                }
              >
                Single Product
              </span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer text-large text-grey-600">
              <input
                type="radio"
                value="variable"
                className="accent-brand-primary size-4 cursor-pointer"
                {...register('productType')}
              />
              <span
                className={
                  productType === 'variable'
                    ? 'text-grey-900 font-medium'
                    : 'text-grey-600'
                }
              >
                Variable Product
              </span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            label={isEditMode ? 'Current Stock (Read-only)' : 'Opening Quantity'}
            type="number"
            min={0}
            required={!isEditMode}
            disabled={isEditMode}
            error={errors.quantity?.message}
            {...register('quantity', {
              required: isEditMode ? false : 'Quantity is required',
              validate: (val) => (val ? validateSafeInput(val) : true),
            })}
          />
          <Input
            label="Cost Price (₦)"
            type="number"
            min={0}
            step="0.01"
            placeholder="0.00"
            error={errors.costPrice?.message}
            {...register('costPrice', {
              validate: (val) => (val ? validateSafeInput(val) : true),
            })}
          />
          <Input
            label="Retail Price (₦)"
            type="number"
            min={0}
            step="0.01"
            required
            error={errors.price?.message}
            {...register('price', {
              required: 'Price is required',
              validate: validateSafeInput,
            })}
          />
        </div>

        {enableWholesale && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Wholesale Price (₦)"
              type="number"
              min={0}
              step="0.01"
              placeholder="Optional bulk price"
              error={errors.wholesalePrice?.message}
              {...register('wholesalePrice', {
                validate: (val) => (val ? validateSafeInput(val) : true),
              })}
            />
            <Input
              label="Minimum Selling Price (₦)"
              type="number"
              min={0}
              step="0.01"
              placeholder="Lowest allowed price without approval"
              error={errors.minPrice?.message}
              {...register('minPrice', {
                validate: (val) => (val ? validateSafeInput(val) : true),
              })}
            />
          </div>
        )}

        {enableSerialTracking && (
          <label className="inline-flex items-center gap-2.5 text-medium font-medium text-grey-800 cursor-pointer pt-1">
            <input
              type="checkbox"
              className="size-4 accent-brand-primary cursor-pointer"
              {...register('trackSerial')}
            />
            Track serial / IMEI numbers for this product
          </label>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Select
            label="Tax Type"
            required
            options={TAX_TYPE_OPTIONS}
            error={errors.taxType?.message}
            {...register('taxType', { required: 'Tax type is required' })}
          />
          <Select
            label="Discount Type"
            required
            options={DISCOUNT_TYPE_OPTIONS}
            error={errors.discountType?.message}
            {...register('discountType', {
              required: 'Discount type is required',
            })}
          />
          <Input
            label="Discount Value"
            type="number"
            min={0}
            step="0.01"
            required
            error={errors.discountValue?.message}
            {...register('discountValue', {
              required: 'Discount value is required',
              validate: validateSafeInput,
            })}
          />
          <Input
            label="Quantity Alert"
            type="number"
            min={0}
            required
            error={errors.quantityAlert?.message}
            {...register('quantityAlert', {
              required: 'Quantity alert is required',
              validate: validateSafeInput,
            })}
          />
        </div>
      </div>
    </AccordionCard>
  )
}

export default PricingStocksSection
