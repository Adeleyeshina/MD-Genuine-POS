export interface Category {
  id: string
  name: string
  slug: string
  parentName?: string
  createdAt: string
  isActive: boolean
  isArchived?: boolean
}

export interface Brand {
  id: string
  name: string
  logo?: string
  createdAt: string
  isActive: boolean
  isArchived?: boolean
}

export interface Unit {
  id: string
  name: string
  shortName: string
  createdAt: string
  isActive: boolean
  isArchived?: boolean
}

export interface VariantAttribute {
  id: string
  name: string
  category: string
  values: Array<string>
  createdAt: string
  isActive: boolean
  isArchived?: boolean
}
