import { Download, PlusCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import ConfirmDialog from '@/components/shared/ConfirmDialog'
import DataTable from '@/components/shared/DataTable'
import PageHeader from '@/components/shared/PageHeader'
import TableUtilityActions from '@/components/shared/TableUtilityActions'
import Button from '@/components/ui/Button'
import { useDebounce } from '@/hooks/useDebounce'
import { useDisclosure } from '@/hooks/useDisclosure'
import { exportToExcel, exportToPdf } from '@/lib/export'
import { PermissionGate } from '@/modules/auth'
import ImportProductModal from '../components/ImportProductModal'
import ProductDetailModal from '../components/ProductDetailModal'
import {
  getProductColumns,
  PRODUCT_EXPORT_COLUMNS,
} from '../components/productColumns'
import { useProductStore } from '../stores/productStore'
import type { Product } from '../types/product'

const ProductsPage = () => {
  const navigate = useNavigate()
  const products = useProductStore((s) => s.products)
  const deleteProduct = useProductStore((s) => s.deleteProduct)

  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [brandFilter, setBrandFilter] = useState('all')
  const [isExporting, setIsExporting] = useState(false)
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null)
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null)
  const importModal = useDisclosure()

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products],
  )

  const brands = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand))).sort(),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase()
    return products.filter((item) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false
      }
      if (brandFilter !== 'all' && item.brand !== brandFilter) return false
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        item.sku.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.brand.toLowerCase().includes(query)
      )
    })
  }, [products, debouncedSearch, categoryFilter, brandFilter])

  const handleResetFilters = () => {
    setSearch('')
    setCategoryFilter('all')
    setBrandFilter('all')
    toast.success('Product list refreshed')
  }

  const handleExportPdf = async () => {
    setIsExporting(true)
    try {
      await exportToPdf({
        filename: 'products',
        title: 'Products List',
        columns: PRODUCT_EXPORT_COLUMNS,
        rows: filteredProducts,
      })
      toast.success('Exported products.pdf')
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportExcel = async () => {
    setIsExporting(true)
    try {
      await exportToExcel({
        filename: 'products',
        sheetName: 'Products',
        columns: PRODUCT_EXPORT_COLUMNS,
        rows: filteredProducts,
      })
      toast.success('Exported products.xlsx')
    } finally {
      setIsExporting(false)
    }
  }

  const handleConfirmDelete = () => {
    if (!deletingProduct) return
    deleteProduct(deletingProduct.id)
    toast.success(`Deleted "${deletingProduct.name}"`)
    setDeletingProduct(null)
  }

  const columns = useMemo(
    () =>
      getProductColumns({
        onView: setViewingProduct,
        onEdit: (product) => navigate(`/products/${product.id}/edit`),
        onDelete: setDeletingProduct,
      }),
    [navigate],
  )

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Products"
        breadcrumbs={[
          { label: 'Dashboard', to: '/dashboard' },
          { label: 'Products' },
        ]}
        showCollapseHeader
        leadingActions={
          <TableUtilityActions
            onExportPdf={handleExportPdf}
            onExportExcel={handleExportExcel}
            onRefresh={handleResetFilters}
            isExporting={isExporting}
          />
        }
        actions={
          <PermissionGate permission="products:create">
            <Button
              onClick={() => navigate('/products/create')}
              leftIcon={<PlusCircle className="size-3.5" />}
              className="flex-1 sm:flex-initial"
            >
              Add Product
            </Button>

            <Button
              variant="secondary"
              onClick={importModal.open}
              leftIcon={<Download className="size-3.5" />}
              className="flex-1 sm:flex-initial"
            >
              Import Product
            </Button>
          </PermissionGate>
        }
      />

      <DataTable
        data={filteredProducts}
        columns={columns}
        keyExtractor={(p) => p.id}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search"
        toolbarActions={
          <>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">Category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by brand"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="h-9.5 rounded-control border border-secondary-soft bg-brand-white px-3 text-medium text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
            >
              <option value="all">Brand</option>
              {brands.map((brand) => (
                <option key={brand} value={brand}>
                  {brand}
                </option>
              ))}
            </select>
          </>
        }
      />

      <ProductDetailModal
        product={viewingProduct}
        onClose={() => setViewingProduct(null)}
      />

      <ImportProductModal
        isOpen={importModal.isOpen}
        onClose={importModal.close}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingProduct)}
        onClose={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Product"
        description={`Are you sure you want to delete "${deletingProduct?.name ?? ''}"? This action cannot be undone.`}
        confirmLabel="Yes, Delete"
      />
    </div>
  )
}

export default ProductsPage
