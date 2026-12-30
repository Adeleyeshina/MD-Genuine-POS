import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { useCustomerStore } from '../stores/customerStore'
import type { Customer } from '../types/pos'

interface CustomerFormModalProps {
  isOpen: boolean
  customer: Customer | null
  onClose: () => void
  onCreated?: (customer: Customer) => void
}

const CustomerFormModal = ({
  isOpen,
  customer,
  onClose,
  onCreated,
}: CustomerFormModalProps) => {
  const addCustomer = useCustomerStore((s) => s.addCustomer)
  const updateCustomer = useCustomerStore((s) => s.updateCustomer)

  const [name, setName] = useState(customer?.name ?? '')
  const [email, setEmail] = useState(customer?.email ?? '')
  const [phone, setPhone] = useState(customer?.phone ?? '')
  const [country, setCountry] = useState(customer?.country ?? 'Nigeria')
  const [address, setAddress] = useState(customer?.address ?? '')
  const [isActive, setIsActive] = useState(customer?.isActive ?? true)
  const [nameError, setNameError] = useState('')

  const handleSubmit = () => {
    if (!name.trim()) {
      setNameError('Customer name is required')
      return
    }
    const payload = {
      name: name.trim(),
      email: email.trim() || '-',
      phone: phone.trim() || '-',
      country: country.trim() || 'Nigeria',
      address: address.trim() || undefined,
      isActive,
    }
    if (customer) {
      updateCustomer(customer.id, payload)
      toast.success(`Updated "${payload.name}"`)
    } else {
      const created = addCustomer(payload)
      toast.success(`Added customer "${created.name}"`)
      onCreated?.(created)
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={customer ? 'Edit Customer' : 'Add Customer'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {customer ? 'Save Changes' : 'Add Customer'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Customer Name"
          required
          placeholder="e.g. Chidi Okafor"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setNameError('')
          }}
          error={nameError}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Phone"
            placeholder="+234 800 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <Input
            label="Email"
            type="email"
            placeholder="customer@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <Input
          label="Country"
          placeholder="Nigeria"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        />
        <Input
          label="Address"
          placeholder="Street address, city"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="size-4 accent-brand-primary"
          />
          Active customer
        </label>
      </div>
    </Modal>
  )
}

export default CustomerFormModal
