export type OrderStatus = 'open' | 'delivered' | 'cancelled'
export type Order = Record<string, unknown>
export type OrdersPage = { items: Order[]; totalCount?: number; totalPages?: number; hasNextPage?: boolean }
export type StatusFilter = 'all' | OrderStatus
