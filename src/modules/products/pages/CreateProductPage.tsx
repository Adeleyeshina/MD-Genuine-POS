import { ArrowLeft, RotateCw } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import PageHeader from '@/components/shared/PageHeader'
import Button from '@/components/ui/Button'
import { sanitizeInput } from '@/lib/sanitize'
import CustomFieldsSection from '../components/CustomFieldsSection'
import PricingStocksSection from '../components/PricingStocksSection'
import ProductImagesSection from '../components/ProductImagesSection'
import ProductInfoSection from '../components/ProductInfoSection'
import type { CreateProductFormValues } from '../types/product'

const DEFAULT_VALUES: CreateProductFormValues = {
  store: '',
  warehouse: '',
  name: '',
  slug: '',
  sku: '',
  sellingType: '',
  category: '',
  subCategory: '',
  brand: '',
  unit: '',
  itemCode: '',
  barcodeSymbology: '',
  description: '',
  productType: 'single',
  quantity: '',
  price: '',
  taxType: '',
  discountType: '',
  discountValue: '',
  quantityAlert: '',
  hasWarranty: true,
  hasManufacturer: true,
  hasExpiry: true,
  warranty: '',
  manufacturer: '',
  manufacturedDate: '',
  expiryOn: '',
}

const CreateProductPage = () => {
  const navigate = useNavigate()
  const [images, setImages] = useState<Array<string>>([])
  const [featuredImageIndex, setFeaturedImageIndex] = useState(0)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateProductFormValues>({
    defaultValues: DEFAULT_VALUES,
  })

  const onSubmit = (data: CreateProductFormValues) => {
    const cleanName = sanitizeInput(data.name)
    toast.success(`Product "${cleanName}" created successfully!`)
    reset(DEFAULT_VALUES)
    setImages([])
    setFeaturedImageIndex(0)
  }

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
    setFeaturedImageIndex((prev) => {
      if (idx === prev) return 0
      if (idx < prev) return prev - 1
      return prev
    })
  }

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Create Product"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Create Product' },
        ]}
        showCollapseHeader
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                reset(DEFAULT_VALUES)
                setImages([])
                setFeaturedImageIndex(0)
              }}
              aria-label="Reset form"
              className="size-8.5 p-0"
            >
              <RotateCw className="size-4" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate('/products')}
              leftIcon={<ArrowLeft className="size-3.5" />}
            >
              Back to Products
            </Button>
          </>
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-5"
        noValidate
      >
        <ProductInfoSection
          register={register}
          control={control}
          errors={errors}
          setValue={setValue}
        />

        <PricingStocksSection
          register={register}
          errors={errors}
          watch={watch}
        />

        <ProductImagesSection
          images={images}
          featuredIndex={featuredImageIndex}
          onAddImages={(urls) => setImages((prev) => [...prev, ...urls])}
          onRemoveImage={handleRemoveImage}
          onSetFeatured={setFeaturedImageIndex}
        />

        <CustomFieldsSection
          register={register}
          errors={errors}
          watch={watch}
        />

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={() => navigate('/products')}>
            Cancel
          </Button>
          <Button type="submit">Add Product</Button>
        </div>
      </form>
    </div>
  )
}

export default CreateProductPage
