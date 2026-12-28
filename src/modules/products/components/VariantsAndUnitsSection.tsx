import { Layers, PlusCircle, Trash2 } from 'lucide-react'
import { useWatch, type Control } from 'react-hook-form'
import AccordionCard from '@/components/shared/AccordionCard'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import MultiSelect from '@/components/ui/MultiSelect'
import { useBusinessStore } from '@/modules/settings'
import { useCatalogStore } from '../stores/catalogStore'
import type { CreateProductFormValues, UnitConversion } from '../types/product'

interface VariantsAndUnitsSectionProps {
  control: Control<CreateProductFormValues>
  unitConversions: Array<UnitConversion>
  selectedAttributes: Record<string, Array<string>>
  onChangeConversions: (next: Array<UnitConversion>) => void
  onChangeAttribute: (attrName: string, values: Array<string>) => void
}

const VariantsAndUnitsSection = ({
  control,
  unitConversions,
  selectedAttributes,
  onChangeConversions,
  onChangeAttribute,
}: VariantsAndUnitsSectionProps) => {
  const [baseUnit, category, subCategory] = useWatch({
    control,
    name: ['unit', 'category', 'subCategory'],
  })
  const enableVariants = useBusinessStore((s) => s.features.enableVariants)
  const units = useCatalogStore((s) => s.units)
  const variantAttributes = useCatalogStore((s) => s.variantAttributes)

  const activeUnits = units.filter((u) => !u.isArchived && u.isActive)
  const activeAttributes = variantAttributes.filter(
    (a) => !a.isArchived && a.isActive,
  )

  const matchedAttributes = activeAttributes.filter((attr) => {
    const attrCat = attr.category.toLowerCase()
    return (
      (subCategory && attrCat === subCategory.toLowerCase()) ||
      (category && attrCat === category.toLowerCase())
    )
  })

  const visibleAttributes =
    matchedAttributes.length > 0 ? matchedAttributes : activeAttributes

  if (!enableVariants && visibleAttributes.length === 0) return null

  const handleAddConversion = () => {
    const fallbackUnit =
      activeUnits.find((u) => u.shortName !== baseUnit)?.shortName ?? 'ctn'
    onChangeConversions([...unitConversions, { unit: fallbackUnit, factor: 1 }])
  }

  const handleUpdateConversion = (
    index: number,
    patch: Partial<UnitConversion>,
  ) => {
    onChangeConversions(
      unitConversions.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    )
  }

  const handleRemoveConversion = (index: number) => {
    onChangeConversions(unitConversions.filter((_, i) => i !== index))
  }

  return (
    <AccordionCard
      title="Unit Conversions & Attributes"
      icon={<Layers className="size-4" />}
    >
      <div className="flex flex-col gap-5">
        {enableVariants && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-large font-semibold text-grey-900">
                  Unit Conversions
                </p>
                <p className="text-small text-grey-600">
                  Define larger pack sizes relative to your base unit (
                  {baseUnit || 'unit'}).
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddConversion}
                leftIcon={<PlusCircle className="size-3.5" />}
              >
                Add Conversion
              </Button>
            </div>

            {unitConversions.length === 0 ? (
              <p className="text-small text-grey-500 rounded-control border border-dashed border-secondary-soft px-3 py-3 text-center">
                No extra conversions added (e.g. 1 coil = 100 yd).
              </p>
            ) : (
              <div className="flex flex-col gap-2.5">
                {unitConversions.map((conv, index) => (
                  <div
                    key={`${conv.unit}-${index}`}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end rounded-control border border-secondary-soft bg-light-400 p-3"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label className="text-medium font-medium text-grey-900">
                        Pack / Alternate Unit
                      </label>
                      <select
                        value={conv.unit}
                        onChange={(e) =>
                          handleUpdateConversion(index, {
                            unit: e.target.value,
                          })
                        }
                        className="h-10 rounded-control border border-secondary-soft bg-brand-white px-3 text-large text-grey-900 outline-none focus:border-brand-primary cursor-pointer"
                      >
                        {activeUnits.map((u) => (
                          <option key={u.id} value={u.shortName}>
                            {u.name} ({u.shortName})
                          </option>
                        ))}
                      </select>
                    </div>

                    <Input
                      label={`Qty in ${baseUnit || 'base unit'}`}
                      type="number"
                      min={1}
                      value={String(conv.factor)}
                      onChange={(e) =>
                        handleUpdateConversion(index, {
                          factor: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveConversion(index)}
                      aria-label="Remove conversion"
                      className="h-10 px-2.5 rounded-control border border-secondary-soft bg-brand-white text-grey-600 hover:border-danger hover:text-danger flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {visibleAttributes.length > 0 && (
          <div className="flex flex-col gap-3 pt-4 border-t border-secondary-soft">
            <div>
              <p className="text-large font-semibold text-grey-900">
                Category Attributes
              </p>
              <p className="text-small text-grey-600">
                {matchedAttributes.length > 0
                  ? `Showing attributes configured for ${subCategory || category}.`
                  : 'Select applicable variant values for this product.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleAttributes.map((attr) => (
                <MultiSelect
                  key={attr.id}
                  label={attr.name}
                  options={attr.values.map((v) => ({ label: v, value: v }))}
                  value={selectedAttributes[attr.name] ?? []}
                  onChange={(vals) => onChangeAttribute(attr.name, vals)}
                  allowCreate
                  placeholder={`Select ${attr.name.toLowerCase()}...`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </AccordionCard>
  )
}

export default VariantsAndUnitsSection
