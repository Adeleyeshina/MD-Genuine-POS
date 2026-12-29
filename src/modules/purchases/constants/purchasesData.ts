import { INITIAL_PRODUCTS } from '@/modules/products/constants/productData'
import { INITIAL_BRANCHES } from '@/modules/settings/constants/businessData'
import type { Purchase, Supplier } from '../types/purchases'

const CURRENT_YEAR = new Date().getFullYear()
const DEFAULT_BRANCH =
  INITIAL_BRANCHES.find((b) => b.isDefault) ?? INITIAL_BRANCHES[0]
const FIRST_PRODUCT = INITIAL_PRODUCTS[0]
const SECOND_PRODUCT = INITIAL_PRODUCTS[1] ?? INITIAL_PRODUCTS[0]

export const INITIAL_SUPPLIERS: Array<Supplier> = [
  {
    id: 'sup-1',
    code: 'SU001',
    name: 'Apex Computers',
    email: 'apexcomputers@example.com',
    phone: '+234 803 451 2290',
    country: 'Nigeria',
    address: '14 Otigba Street, Ikeja, Lagos',
    balanceOwed: 450000,
    isActive: true,
  },
  {
    id: 'sup-2',
    code: 'SU002',
    name: 'Beats Distributors',
    email: 'orders@beatsdist.com',
    phone: '+234 809 712 8841',
    country: 'Nigeria',
    address: '28 Awolowo Road, Ikoyi, Lagos',
    balanceOwed: 0,
    isActive: true,
  },
  {
    id: 'sup-3',
    code: 'SU003',
    name: 'Voltline Electricals',
    email: 'sales@voltline.ng',
    phone: '+234 802 908 1134',
    country: 'Nigeria',
    address: '7 Alaba International Market, Ojo',
    balanceOwed: 185000,
    isActive: true,
  },
  {
    id: 'sup-4',
    code: 'SU004',
    name: 'Prime Hardware Hub',
    email: 'hello@primehardware.com',
    phone: '+234 818 332 7701',
    country: 'Nigeria',
    address: '52 Aba Road, Port Harcourt',
    balanceOwed: 0,
    isActive: false,
  },
]

export const INITIAL_PURCHASES: Array<Purchase> = [
  {
    id: 'pur-1',
    reference: `PO-${CURRENT_YEAR}-101`,
    supplierId: 'sup-1',
    supplierName: 'Apex Computers',
    branchId: DEFAULT_BRANCH.id,
    branchName: DEFAULT_BRANCH.name,
    date: `24 Dec ${CURRENT_YEAR}`,
    items: FIRST_PRODUCT
      ? [
          {
            productId: FIRST_PRODUCT.id,
            productName: FIRST_PRODUCT.name,
            sku: FIRST_PRODUCT.sku,
            quantity: 10,
            unitCost: FIRST_PRODUCT.costPrice ?? Math.round(FIRST_PRODUCT.price * 0.72),
          },
        ]
      : [],
    totalAmount: FIRST_PRODUCT
      ? 10 * (FIRST_PRODUCT.costPrice ?? Math.round(FIRST_PRODUCT.price * 0.72))
      : 450000,
    paidAmount: 0,
    status: 'pending',
    notes: 'Awaiting delivery verification at loading bay',
    createdBy: 'Admin',
  },
  {
    id: 'pur-2',
    reference: `PO-${CURRENT_YEAR}-100`,
    supplierId: 'sup-3',
    supplierName: 'Voltline Electricals',
    branchId: DEFAULT_BRANCH.id,
    branchName: DEFAULT_BRANCH.name,
    date: `18 Dec ${CURRENT_YEAR}`,
    items: SECOND_PRODUCT
      ? [
          {
            productId: SECOND_PRODUCT.id,
            productName: SECOND_PRODUCT.name,
            sku: SECOND_PRODUCT.sku,
            quantity: 20,
            unitCost: SECOND_PRODUCT.costPrice ?? Math.round(SECOND_PRODUCT.price * 0.72),
          },
        ]
      : [],
    totalAmount: SECOND_PRODUCT
      ? 20 * (SECOND_PRODUCT.costPrice ?? Math.round(SECOND_PRODUCT.price * 0.72))
      : 320000,
    paidAmount: SECOND_PRODUCT
      ? 10 * (SECOND_PRODUCT.costPrice ?? Math.round(SECOND_PRODUCT.price * 0.72))
      : 135000,
    status: 'received',
    notes: 'Received in good condition',
    createdBy: 'Admin',
  },
]
