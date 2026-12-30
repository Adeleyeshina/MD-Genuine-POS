import { Building2, Check, Eye, SlidersHorizontal, Receipt } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import FileDropzone from '@/components/shared/FileDropzone'
import PageHeader from '@/components/shared/PageHeader'
import Button from '@/components/ui/Button'
import CreatableSelect from '@/components/ui/CreatableSelect'
import Image from '@/components/ui/Image'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { cn } from '@/lib/utils'
import {
  BUSINESS_TYPE_OPTIONS,
  POS_LAYOUT_OPTIONS,
} from '../constants/businessData'
import { useBusinessStore } from '../stores/businessStore'
import type {
  BusinessProfile,
  PosLayoutId,
  TenantFeatures,
} from '../types/business'

const FEATURE_ITEMS: Array<{
  key: Exclude<keyof TenantFeatures, 'posLayout'>
  title: string
  description: string
}> = [
  {
    key: 'inlineCatalogCreate',
    title: 'Inline Category Creation',
    description:
      'Allow creating categories and brands directly while adding a product.',
  },
  {
    key: 'enableVariants',
    title: 'Product Variants & Unit Conversions',
    description:
      'Enable multi-variant SKUs and conversions like 1 coil = 100 yards.',
  },
  {
    key: 'enableWholesale',
    title: 'Wholesale Pricing',
    description: 'Show wholesale and minimum selling price fields on products.',
  },
  {
    key: 'enableSerialTracking',
    title: 'Serial / IMEI Tracking',
    description: 'Capture serial or IMEI numbers on purchase and checkout.',
  },
]

const BusinessSettingsPage = () => {
  const business = useBusinessStore((s) => s.business)
  const features = useBusinessStore((s) => s.features)
  const updateBusiness = useBusinessStore((s) => s.updateBusiness)
  const updateFeatures = useBusinessStore((s) => s.updateFeatures)

  const [logoPreview, setLogoPreview] = useState<string | undefined>(
    business.logo,
  )
  const [previewLayout, setPreviewLayout] = useState<PosLayoutId | null>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessProfile>({
    defaultValues: business,
  })

  const handleLogoSelect = (files: Array<File>) => {
    const file = files[0]
    if (!file || !file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file')
      return
    }
    setLogoPreview(URL.createObjectURL(file))
  }

  const onSubmit = (data: BusinessProfile) => {
    updateBusiness({
      ...data,
      name: sanitizeInput(data.name),
      phone: sanitizeInput(data.phone),
      email: sanitizeInput(data.email),
      address: sanitizeInput(data.address),
      receiptFooter: sanitizeInput(data.receiptFooter),
      currencySymbol: sanitizeInput(data.currencySymbol) || '₦',
      vatRate: Number(data.vatRate) || 0,
      logo: logoPreview,
    })
    toast.success('Business settings saved')
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Business Settings"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Settings' },
        ]}
        showCollapseHeader
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
        noValidate
      >
        <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-secondary-soft">
            <span className="size-9 rounded-control bg-primary-100 text-brand-primary flex items-center justify-center shrink-0">
              <Building2 className="size-4.5" />
            </span>
            <div>
              <h2 className="heading-6 text-grey-900">Business Profile</h2>
              <p className="text-small text-grey-600">
                Basic information shown on receipts, invoices, and the app shell.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-5">
            <div className="shrink-0 flex flex-col gap-2">
              <span className="text-medium font-medium text-grey-900">
                Business Logo
              </span>
              {logoPreview ? (
                <div className="relative size-28 rounded-card border border-secondary-soft bg-light-500 p-2 overflow-hidden">
                  <Image
                    src={logoPreview}
                    alt="Business logo"
                    containerClassName="size-full"
                    className="size-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setLogoPreview(undefined)}
                    className="absolute bottom-1.5 left-1.5 right-1.5 rounded-sm bg-brand-secondary/90 py-0.5 text-xsmall font-medium text-brand-white cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <FileDropzone
                  accept="image/png,image/jpeg,image/webp"
                  maxSizeMB={5}
                  onFilesSelected={handleLogoSelect}
                  title="Upload Logo"
                  subtitle="Max 5MB"
                  className="size-28 p-2"
                />
              )}
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Business Name"
                required
                error={errors.name?.message}
                {...register('name', {
                  required: 'Business name is required',
                  validate: (val) => validateSafeInput(val),
                })}
              />

              <Controller
                name="type"
                control={control}
                rules={{ required: 'Business type is required' }}
                render={({ field }) => (
                  <CreatableSelect
                    label="Business Type"
                    required
                    options={BUSINESS_TYPE_OPTIONS}
                    value={field.value}
                    onChange={field.onChange}
                    allowCreate
                    error={errors.type?.message}
                  />
                )}
              />

              <Input
                label="Phone Number"
                required
                error={errors.phone?.message}
                {...register('phone', {
                  required: 'Phone number is required',
                  validate: (val) => validateSafeInput(val),
                })}
              />

              <Input
                label="Business Email"
                type="email"
                error={errors.email?.message}
                {...register('email', {
                  validate: (val) => (val ? validateSafeInput(val) : true),
                })}
              />

              <div className="sm:col-span-2">
                <Input
                  label="Address"
                  required
                  error={errors.address?.message}
                  {...register('address', {
                    required: 'Address is required',
                    validate: (val) => validateSafeInput(val),
                  })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-secondary-soft">
            <span className="size-9 rounded-control bg-teal/10 text-teal flex items-center justify-center shrink-0">
              <Receipt className="size-4.5" />
            </span>
            <div>
              <h2 className="heading-6 text-grey-900">
                Tax, Currency &amp; Receipts
              </h2>
              <p className="text-small text-grey-600">
                Configure VAT rate, display currency, and receipt footer note.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Currency Symbol"
              required
              {...register('currencySymbol', { required: true })}
            />

            <Input
              label="VAT Rate (%)"
              type="number"
              step="0.1"
              min="0"
              max="100"
              {...register('vatRate', { valueAsNumber: true })}
            />

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2.5 text-medium font-medium text-grey-800 cursor-pointer">
                <input
                  type="checkbox"
                  className="size-4 accent-brand-primary cursor-pointer"
                  {...register('vatEnabled')}
                />
                Enable VAT on sales
              </label>
            </div>

            <div className="sm:col-span-3">
              <Input
                label="Receipt Footer Message"
                placeholder="e.g. Goods sold in good condition are not returnable."
                {...register('receiptFooter', {
                  validate: (val) => (val ? validateSafeInput(val) : true),
                })}
              />
            </div>
          </div>
        </div>

        <div className="rounded-card border border-secondary-soft bg-brand-white p-5">
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-secondary-soft">
            <span className="size-9 rounded-control bg-info/10 text-info flex items-center justify-center shrink-0">
              <SlidersHorizontal className="size-4.5" />
            </span>
            <div>
              <h2 className="heading-6 text-grey-900">
                Business Features (Tenant Setup)
              </h2>
              <p className="text-small text-grey-600">
                Toggle optional workflows to match how this business operates.
              </p>
            </div>
          </div>

          <div className="divide-y divide-secondary-soft">
            {FEATURE_ITEMS.map((item) => {
              const enabled = features[item.key]
              return (
                <div
                  key={item.key}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-large font-semibold text-grey-900">
                      {item.title}
                    </p>
                    <p className="text-small text-grey-600">
                      {item.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => {
                      updateFeatures({ [item.key]: !enabled })
                      toast.success(
                        `${item.title} ${!enabled ? 'enabled' : 'disabled'}`,
                      )
                    }}
                    className={cn(
                      'relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full transition-colors cursor-pointer',
                      enabled ? 'bg-brand-primary' : 'bg-grey-300',
                    )}
                  >
                    <span
                      className={cn(
                        'size-4 rounded-full bg-brand-white transition-transform',
                        enabled ? 'translate-x-5' : 'translate-x-0.5',
                      )}
                    />
                  </button>
                </div>
              )
            })}

            <div className="pt-5 flex flex-col gap-3">
              <div>
                <p className="text-large font-semibold text-grey-900">
                  POS Screen Layout
                </p>
                <p className="text-small text-grey-600">
                  Preview and choose which POS design this business uses. All
                  layouts share the same cart, pricing, and checkout engine.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {POS_LAYOUT_OPTIONS.map((opt) => {
                  const isSelected = features.posLayout === opt.value
                  return (
                    <div
                      key={opt.value}
                      className={cn(
                        'rounded-card border overflow-hidden bg-brand-white transition-all flex flex-col',
                        isSelected
                          ? 'border-brand-primary ring-2 ring-brand-primary/20'
                          : 'border-secondary-soft hover:border-brand-primary/60',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          updateFeatures({ posLayout: opt.value })
                          toast.success(`POS layout set to ${opt.label}`)
                        }}
                        className="relative aspect-4/3 w-full bg-light-400 overflow-hidden cursor-pointer group"
                      >
                        <Image
                          src={opt.previewImage}
                          alt={opt.label}
                          containerClassName="size-full"
                          className="size-full object-cover object-top transition-transform group-hover:scale-[1.03]"
                        />
                        {isSelected && (
                          <span className="absolute top-2 right-2 size-6 rounded-full bg-brand-primary text-brand-white flex items-center justify-center shadow-sm">
                            <Check className="size-3.5" />
                          </span>
                        )}
                      </button>

                      <div className="p-3 flex items-start justify-between gap-2 mt-auto">
                        <div className="min-w-0">
                          <p className="text-medium font-semibold text-grey-900 truncate">
                            {opt.label}
                          </p>
                          <p className="text-xsmall text-grey-500 line-clamp-2 mt-0.5">
                            {opt.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPreviewLayout(opt.value)}
                          title="Preview full size"
                          className="size-7 rounded-control border border-secondary-soft bg-brand-white text-grey-600 hover:border-brand-primary hover:text-brand-primary flex items-center justify-center cursor-pointer shrink-0"
                        >
                          <Eye className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button type="submit">Save Settings</Button>
        </div>
      </form>

      <Modal
        isOpen={Boolean(previewLayout)}
        onClose={() => setPreviewLayout(null)}
        title={
          POS_LAYOUT_OPTIONS.find((o) => o.value === previewLayout)?.label ??
          'POS Layout Preview'
        }
        size="xl"
        footer={
          previewLayout && (
            <>
              <Button
                variant="secondary"
                onClick={() => setPreviewLayout(null)}
              >
                Close
              </Button>
              <Button
                onClick={() => {
                  const opt = POS_LAYOUT_OPTIONS.find(
                    (o) => o.value === previewLayout,
                  )
                  updateFeatures({ posLayout: previewLayout })
                  toast.success(`POS layout set to ${opt?.label ?? previewLayout}`)
                  setPreviewLayout(null)
                }}
              >
                Use This Design
              </Button>
            </>
          )
        }
      >
        {previewLayout && (
          <div className="rounded-control border border-secondary-soft overflow-hidden bg-light-400">
            <Image
              src={
                POS_LAYOUT_OPTIONS.find((o) => o.value === previewLayout)
                  ?.previewImage ?? ''
              }
              alt="POS layout preview"
              containerClassName="w-full"
              className="w-full h-auto object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  )
}

export default BusinessSettingsPage
