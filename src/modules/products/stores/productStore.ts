import { create } from 'zustand'
import { INITIAL_PRODUCTS } from '../constants/productData'
import type { Product } from '../types/product'

interface ProductState {
  products: Array<Product>
  addProduct: (product: Omit<Product, 'id'>) => void
  updateProduct: (id: string, product: Omit<Product, 'id'>) => void
  deleteProduct: (id: string) => void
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

  updateProduct: (id, product) =>
    set((state) => ({
      products: state.products.map((item) =>
        item.id === id ? { ...product, id } : item,
      ),
    })),

  deleteProduct: (id) =>
    set((state) => ({
      products: state.products.filter((item) => item.id !== id),
    })),
}))
