import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useNavigate, useParams } from 'react-router-dom'
import EmptyState from '@/components/shared/EmptyState'
import PageHeader from '@/components/shared/PageHeader'
import RefreshButton from '@/components/shared/RefreshButton'
import Button from '@/components/ui/Button'
import { sanitizeInput } from '@/lib/sanitize'
import { useAuthStore } from '@/modules/auth'
import { useBusinessStore } from '@/modules/settings'
import BranchAvailabilitySection from '../components/BranchAvailabilitySection'
import CustomFieldsSection from '../components/CustomFieldsSection'
import PricingStocksSection from '../components/PricingStocksSection'
import ProductImagesSection from '../components/ProductImagesSection'
import ProductInfoSection from '../components/ProductInfoSection'
import VariantsAndUnitsSection from '../components/VariantsAndUnitsSection'
import { DEFAULT_PRODUCT_VALUES } from '../constants/productOptions'
import { useProductStore } from '../stores/productStore'
import type {
  CreateProductFormValues,
  Product,
  UnitConversion,
} from '../types/product'

const mapProductToFormValues = (
  product: Product,
): CreateProductFormValues => ({
  ...DEFAULT_PRODUCT_VALUES,
  store: product.store,
  warehouse: product.warehouse,
  name: product.name,
  slug: product.slug,
  sku: product.sku,
  category: product.category,
  subCategory: product.subCategory,
  brand: product.brand,
  unit: product.unit,
  description: product.description ?? '',
  quantity: String(product.qty),
  price: String(product.price),
  costPrice: product.costPrice !== undefined ? String(product.costPrice) : '',
  wholesalePrice:
    product.wholesalePrice !== undefined ? String(product.wholesalePrice) : '',
  minPrice: product.minPrice !== undefined ? String(product.minPrice) : '',
  trackSerial: Boolean(product.trackSerial),
  quantityAlert: String(product.qtyAlert),
})

interface ProductFormViewProps {
  existingProduct?: Product
}

const ProductFormView = ({ existingProduct }: ProductFormViewProps) => {
  const isEditMode = Boolean(existingProduct)
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const addProduct = useProductStore((s) => s.addProduct)
  const updateProduct = useProductStore((s) => s.updateProduct)
  const branches = useBusinessStore((s) => s.branches)

  const initialValues = existingProduct
    ? mapProductToFormValues(existingProduct)
    : DEFAULT_PRODUCT_VALUES

  const [images, setImages] = useState<Array<string>>(() =>
    existingProduct?.image ? [existingProduct.image] : [],
  )
  const [featuredImageIndex, setFeaturedImageIndex] = useState(0)
  const [availableInAllBranches, setAvailableInAllBranches] = useState(
    existingProduct?.availableInAllBranches ?? true,
  )
  const [selectedBranchIds, setSelectedBranchIds] = useState<Array<string>>(
    () => existingProduct?.branchIds ?? [],
  )
  const [unitConversions, setUnitConversions] = useState<Array<UnitConversion>>(
    () => existingProduct?.unitConversions ?? [],
  )
  const [selectedAttributes, setSelectedAttributes] = useState<
    Record<string, Array<string>>
  >(() => existingProduct?.attributes ?? {})

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CreateProductFormValues>({
    defaultValues: initialValues,
  })

  const onSubmit = (data: CreateProductFormValues) => {
    if (!availableInAllBranches && selectedBranchIds.length === 0) {
      toast.error('Please select at least one branch for this product')
      return
    }

    const cleanName = sanitizeInput(data.name)
    const selectedBranchNames = branches
      .filter((b) => selectedBranchIds.includes(b.id))
      .map((b) => b.name)
    const storeLabel = availableInAllBranches
      ? 'All Branches'
      : selectedBranchNames.join(', ') || data.store

    const payload = {
      sku: sanitizeInput(data.sku),
      name: cleanName,
      slug: sanitizeInput(data.slug),
      category: data.category,
      subCategory: data.subCategory,
      brand: data.brand,
      price: Number(data.price) || 0,
      costPrice: data.costPrice ? Number(data.costPrice) : undefined,
      wholesalePrice: data.wholesalePrice
        ? Number(data.wholesalePrice)
        : undefined,
      minPrice: data.minPrice ? Number(data.minPrice) : undefined,
      trackSerial: data.trackSerial,
      unit: data.unit,
      unitConversions,
      attributes: selectedAttributes,
      qty: Number(data.quantity) || 0,
      qtyAlert: Number(data.quantityAlert) || 0,
      store: storeLabel,
      warehouse: data.warehouse,
      createdBy: existingProduct?.createdBy ?? user?.name ?? 'Admin',
      image: images[featuredImageIndex],
      description: data.description,
      availableInAllBranches,
      branchIds: availableInAllBranches ? [] : selectedBranchIds,
    }

    if (isEditMode && existingProduct) {
      updateProduct(existingProduct.id, payload)
      toast.success(`Product "${cleanName}" updated successfully!`)
      navigate('/products')
      return
    }

    addProduct(payload)
    toast.success(`Product "${cleanName}" created successfully!`)
    reset(DEFAULT_PRODUCT_VALUES)
    setImages([])
    setFeaturedImageIndex(0)
    setAvailableInAllBranches(true)
    setSelectedBranchIds([])
    setUnitConversions([])
    setSelectedAttributes({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggleBranch = (branchId: string) => {
    setSelectedBranchIds((prev) =>
      prev.includes(branchId)
        ? prev.filter((id) => id !== branchId)
        : [...prev, branchId],
    )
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
        title={isEditMode ? 'Edit Product' : 'Create Product'}
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Products', to: '/products' },
          { label: isEditMode ? 'Edit Product' : 'Create Product' },
        ]}
        showCollapseHeader
        leadingActions={
          <RefreshButton
            onClick={() => {
              reset(initialValues)
              setImages(existingProduct?.image ? [existingProduct.image] : [])
              setFeaturedImageIndex(0)
            }}
            ariaLabel="Reset form"
            title="Reset form"
          />
        }
        actions={
          <Button
            variant="secondary"
            onClick={() => navigate('/products')}
            leftIcon={<ArrowLeft className="size-3.5" />}
          >
            Back to Products
          </Button>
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
          isEditMode={isEditMode}
        />

        <VariantsAndUnitsSection
          control={control}
          unitConversions={unitConversions}
          selectedAttributes={selectedAttributes}
          onChangeConversions={setUnitConversions}
          onChangeAttribute={(attrName, values) =>
            setSelectedAttributes((prev) => ({ ...prev, [attrName]: values }))
          }
        />

        <ProductImagesSection
          images={images}
          featuredIndex={featuredImageIndex}
          onAddImages={(urls) => setImages((prev) => [...prev, ...urls])}
          onRemoveImage={handleRemoveImage}
          onSetFeatured={setFeaturedImageIndex}
        />

        <BranchAvailabilitySection
          availableInAllBranches={availableInAllBranches}
          selectedBranchIds={selectedBranchIds}
          onToggleAll={setAvailableInAllBranches}
          onToggleBranch={handleToggleBranch}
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
          <Button type="submit">
            {isEditMode ? 'Save Changes' : 'Add Product'}
          </Button>
        </div>
      </form>
    </div>
  )
}

const CreateProductPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const existingProduct = id ? products.find((p) => p.id === id) : undefined

  if (id && !existingProduct) {
    return (
      <div className="py-12">
        <EmptyState
          title="Product Not Found"
          description="The product you are trying to edit could not be found."
          actionLabel="Back to Products"
          onAction={() => navigate('/products')}
        />
      </div>
    )
  }

  return (
    <ProductFormView
      key={existingProduct?.id ?? 'create'}
      existingProduct={existingProduct}
    />
  )
}

export default CreateProductPage
