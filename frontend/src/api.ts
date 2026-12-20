import { PAGE_SIZE, parseOrdersPage } from './orders'
import type { StatusFilter } from './types'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export async function fetchOrders(status: StatusFilter, page: number, signal: AbortSignal) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) })
  if (status !== 'all') params.set('status', status)
  const response = await fetch(`${API_BASE_URL}/api/orders?${params}`, { signal })
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string; title?: string } | null
    throw new Error(body?.error ?? body?.title ?? `טעינת ההזמנות נכשלה (${response.status}).`)
  }
  return parseOrdersPage(await response.json())
}
