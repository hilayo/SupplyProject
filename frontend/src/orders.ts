import type { Order, OrdersPage, StatusFilter } from './types'

export const PAGE_SIZE = 10

export const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'הכל' },
  { value: 'open', label: 'פתוחות' },
  { value: 'delivered', label: 'סופקו' },
  { value: 'cancelled', label: 'בוטלו' },
]

const FIELD_ALIASES = {
  id: ['id', 'orderid', 'number', 'ordernumber'],
  supplier: ['suppliername', 'supplier', 'vendorname', 'vendor', 'supplierid'],
  date: ['orderdate', 'createdat', 'createddate', 'date'],
  status: ['status', 'orderstatus'],
  amount: ['totalamount', 'amount', 'total', 'price', 'orderamount'],
} as const

export function normalizedKey(value: string) {
  return value.replace(/[_\s-]/g, '').toLowerCase()
}

export function readField(order: Order, aliases: readonly string[]) {
  const entries = Object.entries(order).map(([key, value]) => [normalizedKey(key), value] as const)
  for (const alias of aliases) {
    const match = entries.find(([key]) => key === alias)
    if (match) return match[1]
  }
  return undefined
}

export function asText(value: unknown) {
  if (value === null || value === undefined || value === '') return '—'
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}

export function statusLabel(status: unknown) {
  const value = String(status ?? '').toLowerCase()
  if (value === 'open') return 'פתוחה'
  if (value === 'delivered') return 'סופקה'
  if (value === 'cancelled') return 'בוטלה'
  return asText(status)
}

export function getOrderFields(order: Order) {
  return {
    orderId: readField(order, FIELD_ALIASES.id),
    supplier: readSupplier(order),
    date: readField(order, FIELD_ALIASES.date),
    orderStatus: readField(order, FIELD_ALIASES.status),
    amount: readField(order, FIELD_ALIASES.amount),
  }
}

export function readSupplier(order: Order) {
  const name = readField(order, ['suppliername', 'vendorname'])
  if (name !== null && name !== undefined && name !== '') return name

  const supplier = readField(order, ['supplier', 'vendor'])
  if (supplier && typeof supplier === 'object') {
    const supplierRecord = supplier as Record<string, unknown>
    const nestedName = readField(supplierRecord, ['name', 'suppliername', 'vendorname'])
    if (nestedName !== null && nestedName !== undefined && nestedName !== '') return nestedName
  }
  if (supplier !== null && supplier !== undefined && supplier !== '') return supplier

  return readField(order, ['supplierid', 'vendorid'])
}

export function parseOrdersPage(payload: unknown): OrdersPage {
  if (Array.isArray(payload)) return { items: payload as Order[] }
  if (!payload || typeof payload !== 'object') throw new Error('מבנה התשובה מהשרת אינו תקין.')
  const data = payload as Record<string, unknown>
  const rows = data.items ?? data.orders ?? data.data ?? data.results
  if (!Array.isArray(rows)) throw new Error('לא נמצאה רשימת הזמנות בתשובת השרת.')
  const totalCount = Number(data.totalCount ?? data.totalItems ?? data.count)
  const totalPages = Number(data.totalPages ?? data.pageCount)
  return {
    items: rows as Order[],
    totalCount: Number.isFinite(totalCount) && totalCount >= 0 ? totalCount : undefined,
    totalPages: Number.isFinite(totalPages) && totalPages >= 0 ? totalPages : undefined,
    hasNextPage: typeof data.hasNextPage === 'boolean' ? data.hasNextPage : undefined,
  }
}
