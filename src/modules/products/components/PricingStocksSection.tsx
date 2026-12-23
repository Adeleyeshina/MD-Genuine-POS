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
import {
  DISCOUNT_TYPE_OPTIONS,
  TAX_TYPE_OPTIONS,
} from '../constants/productOptions'
import type { CreateProductFormValues } from '../types/product'

interface PricingStocksSectionProps {
  register: UseFormRegister<CreateProductFormValues>
  errors: FieldErrors<CreateProductFormValues>
  watch: UseFormWatch<CreateProductFormValues>
}

const PricingStocksSection = ({
  register,
  errors,
  watch,
}: PricingStocksSectionProps) => {
  const productType = watch('productType')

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
            label="Quantity"
            type="number"
            min={0}
            required
            error={errors.quantity?.message}
            {...register('quantity', {
              required: 'Quantity is required',
              validate: validateSafeInput,
            })}
          />
          <Input
            label="Price"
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
          <Select
            label="Tax Type"
            required
            options={TAX_TYPE_OPTIONS}
            error={errors.taxType?.message}
            {...register('taxType', { required: 'Tax type is required' })}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
