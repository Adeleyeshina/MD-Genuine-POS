export { default as ReceiptModal } from './components/ReceiptModal'
export { default as CustomersPage } from './pages/CustomersPage'
export { default as PosPage } from './pages/PosPage'
export { posRoutes, posTerminalRoutes } from './routes'
export { useCustomerStore, WALK_IN_CUSTOMER_ID } from './stores/customerStore'
export { usePosStore } from './stores/posStore'
export type {
  CartItem,
  Customer,
  HeldOrder,
  PosPaymentMethod,
  SaleRecord,
} from './types/pos'
