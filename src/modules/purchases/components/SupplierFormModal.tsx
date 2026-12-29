import { useState } from 'react'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { usePurchasesStore } from '../stores/purchasesStore'
import type { Supplier } from '../types/purchases'

interface SupplierFormModalProps {
  isOpen: boolean
  supplier: Supplier | null
  onClose: () => void
}

const SupplierFormModal = ({
  isOpen,
  supplier,
  onClose,
}: SupplierFormModalProps) => {
  const addSupplier = usePurchasesStore((s) => s.addSupplier)
  const updateSupplier = usePurchasesStore((s) => s.updateSupplier)

  const [name, setName] = useState(supplier?.name ?? '')
  const [email, setEmail] = useState(supplier?.email ?? '')
  const [phone, setPhone] = useState(supplier?.phone ?? '')
  const [country, setCountry] = useState(supplier?.country ?? 'Nigeria')
  const [address, setAddress] = useState(supplier?.address ?? '')
  const [isActive, setIsActive] = useState(supplier?.isActive ?? true)
  const [nameError, setNameError] = useState('')

  const handleSubmit = () => {
    if (!name.trim()) {
      setNameError('Supplier name is required')
      return
    }
    const payload = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      country: country.trim() || 'Nigeria',
      address: address.trim() || undefined,
      isActive,
    }
    if (supplier) {
      updateSupplier(supplier.id, payload)
      toast.success(`Updated "${payload.name}"`)
    } else {
      addSupplier(payload)
      toast.success(`Added supplier "${payload.name}"`)
    }
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={supplier ? 'Edit Supplier' : 'Add Supplier'}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            {supplier ? 'Save Changes' : 'Add Supplier'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Supplier Name"
          required
          placeholder="e.g. Apex Computers"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            setNameError('')
          }}
          error={nameError}
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Email"
            type="email"
            placeholder="supplier@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Phone"
            placeholder="+234 800 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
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
          Active supplier
        </label>
      </div>
    </Modal>
  )
}

export default SupplierFormModal
