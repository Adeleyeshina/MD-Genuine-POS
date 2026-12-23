import { List } from 'lucide-react'
import type {
  FieldErrors,
  UseFormRegister,
  UseFormWatch,
} from 'react-hook-form'
import AccordionCard from '@/components/shared/AccordionCard'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { validateSafeInput } from '@/lib/sanitize'
import { WARRANTY_OPTIONS } from '../constants/productOptions'
import type { CreateProductFormValues } from '../types/product'

interface CustomFieldsSectionProps {
  register: UseFormRegister<CreateProductFormValues>
  errors: FieldErrors<CreateProductFormValues>
  watch: UseFormWatch<CreateProductFormValues>
}

const CustomFieldsSection = ({
  register,
  errors,
  watch,
}: CustomFieldsSectionProps) => {
  const hasWarranty = watch('hasWarranty')
  const hasManufacturer = watch('hasManufacturer')
  const hasExpiry = watch('hasExpiry')

  return (
    <AccordionCard title="Custom Fields" icon={<List className="size-4" />}>
      <div className="flex flex-col gap-4">
        <div className="rounded-card bg-light-900 p-3.75 flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 cursor-pointer text-xlarge text-grey-600">
            <input
              type="checkbox"
              className="accent-brand-primary size-4 rounded-control cursor-pointer"
              {...register('hasWarranty')}
            />
            <span>Warranties</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer text-xlarge text-grey-600">
            <input
              type="checkbox"
              className="accent-brand-primary size-4 rounded-control cursor-pointer"
              {...register('hasManufacturer')}
            />
            <span>Manufacturer</span>
          </label>

          <label className="inline-flex items-center gap-2 cursor-pointer text-xlarge text-grey-600">
            <input
              type="checkbox"
              className="accent-brand-primary size-4 rounded-control cursor-pointer"
              {...register('hasExpiry')}
            />
            <span>Expiry</span>
          </label>
        </div>

        {(hasWarranty || hasManufacturer) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hasWarranty && (
              <Select
                label="Warranty"
                required
                options={WARRANTY_OPTIONS}
                error={errors.warranty?.message}
                {...register('warranty', {
                  required: hasWarranty ? 'Warranty is required' : false,
                })}
              />
            )}

            {hasManufacturer && (
              <Input
                label="Manufacturer"
                required
                error={errors.manufacturer?.message}
                {...register('manufacturer', {
                  required: hasManufacturer
                    ? 'Manufacturer is required'
                    : false,
                  validate: validateSafeInput,
                })}
              />
            )}
          </div>
        )}

        {hasExpiry && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Manufactured Date"
              type="date"
              required
              error={errors.manufacturedDate?.message}
              {...register('manufacturedDate', {
                required: hasExpiry ? 'Manufactured date is required' : false,
              })}
            />

            <Input
              label="Expiry On"
              type="date"
              required
              error={errors.expiryOn?.message}
              {...register('expiryOn', {
                required: hasExpiry ? 'Expiry date is required' : false,
              })}
            />
          </div>
        )}
      </div>
    </AccordionCard>
  )
}

export default CustomFieldsSection
