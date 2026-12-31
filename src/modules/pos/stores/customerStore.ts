import { create } from 'zustand'
import type { Customer } from '../types/pos'

export const WALK_IN_CUSTOMER_ID = 'cust-walkin'

export interface CustomerLedgerEntry {
  id: string
  customerId: string
  type: 'credit_sale' | 'payment'
  amount: number
  balanceAfter: number
  reference: string
  note: string
  createdAt: string
}

const INITIAL_CUSTOMERS: Array<Customer> = [
  {
    id: WALK_IN_CUSTOMER_ID,
    code: 'CU000',
    name: 'Walk In Customer',
    email: '-',
    phone: '-',
    country: 'Nigeria',
    debtBalance: 0,
    isWalkIn: true,
    isActive: true,
  },
  {
    id: 'cust-1',
    code: 'CU001',
    name: 'Chidi Okafor',
    email: 'chidi.okafor@example.com',
    phone: '+234 803 211 4401',
    country: 'Nigeria',
    address: '15 Admiralty Way, Lekki',
    debtBalance: 45000,
    isActive: true,
  },
  {
    id: 'cust-2',
    code: 'CU002',
    name: 'Amina Yusuf',
    email: 'amina.yusuf@example.com',
    phone: '+234 809 552 8190',
    country: 'Nigeria',
    address: '22 Allen Avenue, Ikeja',
    debtBalance: 0,
    isActive: true,
  },
  {
    id: 'cust-3',
    code: 'CU003',
    name: 'Tunde Adeyemi',
    email: 'tunde.adeyemi@example.com',
    phone: '+234 802 778 1902',
    country: 'Nigeria',
    address: '9 Ring Road, Ibadan',
    debtBalance: 18000,
    isActive: true,
  },
  {
    id: 'cust-4',
    code: 'CU004',
    name: 'Ngozi Eze',
    email: 'ngozi.eze@example.com',
    phone: '+234 818 604 3328',
    country: 'Nigeria',
    address: '44 Ogui Road, Enugu',
    debtBalance: 0,
    isActive: false,
  },
]

const CURRENT_YEAR = new Date().getFullYear()

const INITIAL_LEDGER: Array<CustomerLedgerEntry> = [
  {
    id: 'led-1',
    customerId: 'cust-1',
    type: 'credit_sale',
    amount: 75000,
    balanceAfter: 75000,
    reference: `INV-${CURRENT_YEAR}-10412`,
    note: 'Credit sale — Beats Pro & accessories',
    createdAt: `${CURRENT_YEAR}-12-10T10:30:00Z`,
  },
  {
    id: 'led-2',
    customerId: 'cust-1',
    type: 'payment',
    amount: 30000,
    balanceAfter: 45000,
    reference: `PAY-${CURRENT_YEAR}-201`,
    note: 'Part payment via bank transfer',
    createdAt: `${CURRENT_YEAR}-12-18T14:15:00Z`,
  },
  {
    id: 'led-3',
    customerId: 'cust-3',
    type: 'credit_sale',
    amount: 18000,
    balanceAfter: 18000,
    reference: `INV-${CURRENT_YEAR}-10428`,
    note: 'Credit sale — Store balance',
    createdAt: `${CURRENT_YEAR}-12-20T09:00:00Z`,
  },
]

interface CustomerState {
  customers: Array<Customer>
  ledger: Array<CustomerLedgerEntry>
  addCustomer: (
    customer: Omit<Customer, 'id' | 'code' | 'debtBalance'>,
  ) => Customer
  updateCustomer: (
    id: string,
    customer: Omit<Customer, 'id' | 'code' | 'debtBalance'>,
  ) => void
  archiveCustomer: (id: string) => void
  adjustDebt: (
    id: string,
    delta: number,
    meta?: { reference?: string; note?: string },
  ) => void
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: INITIAL_CUSTOMERS,
  ledger: INITIAL_LEDGER,

  addCustomer: (customer) => {
    const nextNum = get().customers.length
    const created: Customer = {
      ...customer,
      id: `cust-${Date.now()}`,
      code: `CU${String(nextNum).padStart(3, '0')}`,
      debtBalance: 0,
    }
    set((state) => ({
      customers: [created, ...state.customers],
    }))
    return created
  },

  updateCustomer: (id, customer) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id ? { ...c, ...customer } : c,
      ),
    })),

  archiveCustomer: (id) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id && !c.isWalkIn ? { ...c, isArchived: true } : c,
      ),
    })),

  adjustDebt: (id, delta, meta) =>
    set((state) => {
      const target = state.customers.find((c) => c.id === id)
      if (!target || delta === 0) return state
      const balanceAfter = Math.max(0, target.debtBalance + delta)
      const entry: CustomerLedgerEntry = {
        id: `led-${Date.now()}`,
        customerId: id,
        type: delta > 0 ? 'credit_sale' : 'payment',
        amount: Math.abs(delta),
        balanceAfter,
        reference:
          meta?.reference ||
          `${delta > 0 ? 'INV' : 'PAY'}-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
        note:
          meta?.note || (delta > 0 ? 'Credit sale' : 'Debt repayment'),
        createdAt: new Date().toISOString(),
      }
      return {
        customers: state.customers.map((c) =>
          c.id === id ? { ...c, debtBalance: balanceAfter } : c,
        ),
        ledger: [entry, ...state.ledger],
      }
    }),
}))
