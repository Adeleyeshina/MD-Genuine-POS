import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import { sanitizeInput, validateSafeInput } from '@/lib/sanitize'
import { useCatalogStore } from '../stores/catalogStore'
import type { Unit } from '../types/catalog'

interface UnitFormValues {
  name: string
  shortName: string
  isActive: boolean
}

interface UnitFormContentProps {
  unit?: Unit | null
  onClose: () => void
}

const UnitFormContent = ({ unit, onClose }: UnitFormContentProps) => {
  const isEditMode = Boolean(unit)
  const addUnit = useCatalogStore((s) => s.addUnit)
  const updateUnit = useCatalogStore((s) => s.updateUnit)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UnitFormValues>({
    defaultValues: unit
      ? {
          name: unit.name,
          shortName: unit.shortName,
          isActive: unit.isActive,
        }
      : { name: '', shortName: '', isActive: true },
  })

  const onSubmit = (data: UnitFormValues) => {
    const payload = {
      name: sanitizeInput(data.name),
      shortName: sanitizeInput(data.shortName),
      isActive: data.isActive,
    }
    if (isEditMode && unit) {
      updateUnit(unit.id, payload)
      toast.success(`Updated unit "${payload.name}"`)
    } else {
      addUnit(payload)
      toast.success(`Added unit "${payload.name}"`)
    }
    onClose()
  }

  return (
    <form
      id="unit-form"
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      <Input
        label="Unit Name"
        required
        placeholder="e.g. Coil"
        error={errors.name?.message}
        {...register('name', {
          required: 'Unit name is required',
          validate: validateSafeInput,
        })}
      />

      <Input
        label="Short Name"
        required
        placeholder="e.g. coil, yd, pc, ctn"
        error={errors.shortName?.message}
        {...register('shortName', {
          required: 'Short name is required',
          validate: validateSafeInput,
        })}
      />

      <label className="flex items-center gap-2 text-medium text-grey-700 cursor-pointer">
        <input
          type="checkbox"
          className="size-4 accent-brand-primary cursor-pointer"
          {...register('isActive')}
        />
        Active unit
      </label>
    </form>
  )
}

interface UnitFormModalProps {
  isOpen: boolean
  unit?: Unit | null
  onClose: () => void
}

const UnitFormModal = ({ isOpen, unit, onClose }: UnitFormModalProps) => (
  <Modal
    isOpen={isOpen}
    onClose={onClose}
    title={unit ? 'Edit Unit' : 'Add Unit'}
    footer={
      <>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" form="unit-form">
          {unit ? 'Save Changes' : 'Add Unit'}
        </Button>
      </>
    }
  >
    <UnitFormContent key={unit?.id ?? 'create'} unit={unit} onClose={onClose} />
  </Modal>
)

export default UnitFormModal
