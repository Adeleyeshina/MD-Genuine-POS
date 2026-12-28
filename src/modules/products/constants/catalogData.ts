import type { Brand, Category, Unit, VariantAttribute } from '../types/catalog'

const CURRENT_YEAR = new Date().getFullYear()

export const INITIAL_CATEGORIES: Array<Category> = [
  {
    id: 'cat-1',
    name: 'Computers',
    slug: 'computers',
    createdAt: `10 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'cat-2',
    name: 'Laptops',
    slug: 'laptops',
    parentName: 'Computers',
    createdAt: `10 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'cat-3',
    name: 'Electronics',
    slug: 'electronics',
    createdAt: `12 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'cat-4',
    name: 'Audio & Headsets',
    slug: 'audio-headsets',
    parentName: 'Electronics',
    createdAt: `12 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'cat-5',
    name: 'Electrical',
    slug: 'electrical',
    createdAt: `14 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'cat-6',
    name: 'Cables',
    slug: 'cables',
    parentName: 'Electrical',
    createdAt: `14 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'cat-7',
    name: 'Shoe',
    slug: 'shoe',
    createdAt: `16 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
]

export const INITIAL_BRANDS: Array<Brand> = [
  {
    id: 'brd-1',
    name: 'Lenovo',
    createdAt: `12 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'brd-2',
    name: 'Beats',
    createdAt: `15 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'brd-3',
    name: 'Nike',
    createdAt: `18 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'brd-4',
    name: 'Apple',
    createdAt: `22 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'brd-5',
    name: 'Amazon',
    createdAt: `04 Feb ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'brd-6',
    name: 'Modern Wave',
    createdAt: `10 Feb ${CURRENT_YEAR}`,
    isActive: true,
  },
]

export const INITIAL_UNITS: Array<Unit> = [
  {
    id: 'unt-1',
    name: 'Piece',
    shortName: 'pc',
    createdAt: `10 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'unt-2',
    name: 'Yard',
    shortName: 'yd',
    createdAt: `10 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'unt-3',
    name: 'Metre',
    shortName: 'm',
    createdAt: `10 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'unt-4',
    name: 'Coil',
    shortName: 'coil',
    createdAt: `12 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'unt-5',
    name: 'Carton',
    shortName: 'ctn',
    createdAt: `14 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'unt-6',
    name: 'Pack',
    shortName: 'pk',
    createdAt: `16 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
]

export const INITIAL_VARIANT_ATTRIBUTES: Array<VariantAttribute> = [
  {
    id: 'var-1',
    name: 'Gauge',
    category: 'Cables',
    values: ['1.0mm', '1.5mm', '2.5mm', '4.0mm', '6.0mm'],
    createdAt: `12 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'var-2',
    name: 'Colour',
    category: 'Electronics',
    values: ['Black', 'White', 'Red', 'Blue'],
    createdAt: `14 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'var-3',
    name: 'Wattage',
    category: 'Lighting',
    values: ['10W', '20W', '50W', '100W'],
    createdAt: `18 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
  {
    id: 'var-4',
    name: 'Size',
    category: 'Shoe',
    values: ['40', '41', '42', '43', '44'],
    createdAt: `20 Jan ${CURRENT_YEAR}`,
    isActive: true,
  },
]
