import { create } from 'zustand'
import {
  INITIAL_BRANDS,
  INITIAL_CATEGORIES,
  INITIAL_UNITS,
  INITIAL_VARIANT_ATTRIBUTES,
} from '../constants/catalogData'
import type { Brand, Category, Unit, VariantAttribute } from '../types/catalog'

const formatToday = () =>
  new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

interface CatalogState {
  categories: Array<Category>
  brands: Array<Brand>
  units: Array<Unit>
  variantAttributes: Array<VariantAttribute>
  addCategory: (
    data: Pick<Category, 'name' | 'slug' | 'parentName' | 'isActive'>,
  ) => void
  updateCategory: (
    id: string,
    data: Pick<Category, 'name' | 'slug' | 'parentName' | 'isActive'>,
  ) => void
  archiveCategory: (id: string) => void
  addBrand: (data: Pick<Brand, 'name' | 'logo' | 'isActive'>) => void
  updateBrand: (
    id: string,
    data: Pick<Brand, 'name' | 'logo' | 'isActive'>,
  ) => void
  archiveBrand: (id: string) => void
  addUnit: (data: Pick<Unit, 'name' | 'shortName' | 'isActive'>) => void
  updateUnit: (
    id: string,
    data: Pick<Unit, 'name' | 'shortName' | 'isActive'>,
  ) => void
  archiveUnit: (id: string) => void
  addVariantAttribute: (
    data: Pick<VariantAttribute, 'name' | 'category' | 'values' | 'isActive'>,
  ) => void
  updateVariantAttribute: (
    id: string,
    data: Pick<VariantAttribute, 'name' | 'category' | 'values' | 'isActive'>,
  ) => void
  archiveVariantAttribute: (id: string) => void
}

export const useCatalogStore = create<CatalogState>((set) => ({
  categories: INITIAL_CATEGORIES,
  brands: INITIAL_BRANDS,
  units: INITIAL_UNITS,
  variantAttributes: INITIAL_VARIANT_ATTRIBUTES,

  addCategory: (data) =>
    set((state) => ({
      categories: [
        { ...data, id: `cat-${Date.now()}`, createdAt: formatToday() },
        ...state.categories,
      ],
    })),

  updateCategory: (id, data) =>
    set((state) => ({
      categories: state.categories.map((item) =>
        item.id === id ? { ...item, ...data } : item,
      ),
    })),

  archiveCategory: (id) =>
    set((state) => ({
      categories: state.categories.map((item) =>
        item.id === id ? { ...item, isArchived: true } : item,
      ),
    })),

  addBrand: (data) =>
    set((state) => ({
      brands: [
        { ...data, id: `brd-${Date.now()}`, createdAt: formatToday() },
        ...state.brands,
      ],
    })),

  updateBrand: (id, data) =>
    set((state) => ({
      brands: state.brands.map((item) =>
        item.id === id ? { ...item, ...data } : item,
      ),
    })),

  archiveBrand: (id) =>
    set((state) => ({
      brands: state.brands.map((item) =>
        item.id === id ? { ...item, isArchived: true } : item,
      ),
    })),

  addUnit: (data) =>
    set((state) => ({
      units: [
        { ...data, id: `unt-${Date.now()}`, createdAt: formatToday() },
        ...state.units,
      ],
    })),

  updateUnit: (id, data) =>
    set((state) => ({
      units: state.units.map((item) =>
        item.id === id ? { ...item, ...data } : item,
      ),
    })),

  archiveUnit: (id) =>
    set((state) => ({
      units: state.units.map((item) =>
        item.id === id ? { ...item, isArchived: true } : item,
      ),
    })),

  addVariantAttribute: (data) =>
    set((state) => ({
      variantAttributes: [
        { ...data, id: `var-${Date.now()}`, createdAt: formatToday() },
        ...state.variantAttributes,
      ],
    })),

  updateVariantAttribute: (id, data) =>
    set((state) => ({
      variantAttributes: state.variantAttributes.map((item) =>
        item.id === id ? { ...item, ...data } : item,
      ),
    })),

  archiveVariantAttribute: (id) =>
    set((state) => ({
      variantAttributes: state.variantAttributes.map((item) =>
        item.id === id ? { ...item, isArchived: true } : item,
      ),
    })),
}))
