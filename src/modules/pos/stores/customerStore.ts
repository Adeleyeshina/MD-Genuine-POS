import { create } from 'zustand'
import type { Customer } from '../types/pos'

export const WALK_IN_CUSTOMER_ID = 'cust-walkin'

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

interface CustomerState {
  customers: Array<Customer>
  addCustomer: (
    customer: Omit<Customer, 'id' | 'code' | 'debtBalance'>,
  ) => Customer
  updateCustomer: (
    id: string,
    customer: Omit<Customer, 'id' | 'code' | 'debtBalance'>,
  ) => void
  archiveCustomer: (id: string) => void
  adjustDebt: (id: string, delta: number) => void
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: INITIAL_CUSTOMERS,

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

  adjustDebt: (id, delta) =>
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id
          ? { ...c, debtBalance: Math.max(0, c.debtBalance + delta) }
          : c,
      ),
    })),
}))
