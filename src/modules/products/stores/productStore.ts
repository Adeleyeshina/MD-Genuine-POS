import { create } from 'zustand'
import { INITIAL_PRODUCTS } from '../constants/productData'
import type { Product } from '../types/product'

interface ProductState {
  products: Array<Product>
  addProduct: (product: Omit<Product, 'id'>) => void
  addProducts: (products: Array<Omit<Product, 'id'>>) => void
  updateProduct: (id: string, product: Omit<Product, 'id'>) => void
  setProductQty: (id: string, qty: number) => void
  archiveProduct: (id: string) => void
}

export const useProductStore = create<ProductState>((set) => ({
  products: INITIAL_PRODUCTS,

  addProduct: (product) =>
    set((state) => ({
      products: [
        {
          ...product,
          id: `prd-${Date.now()}`,
        },
        ...state.products,
      ],
    })),

  addProducts: (products) =>
    set((state) => {
      const base = Date.now()
      const created = products.map((product, index) => ({
        ...product,
        id: `prd-${base}-${index}`,
      }))
      return {
        products: [...created, ...state.products],
      }
    }),

  updateProduct: (id, product) =>
    set((state) => ({
      products: state.products.map((item) =>
        item.id === id ? { ...product, id } : item,
      ),
    })),

  setProductQty: (id, qty) =>
    set((state) => ({
      products: state.products.map((item) =>
        item.id === id ? { ...item, qty } : item,
      ),
    })),

  archiveProduct: (id) =>
    set((state) => ({
      products: state.products.map((item) =>
        item.id === id ? { ...item, isArchived: true } : item,
      ),
    })),
}))
