import { PAGE_SIZE } from '../orders'
import type { OrdersPage, StatusFilter } from '../types'
import { StatusFilters } from './StatusFilters'
import { OrdersTable } from './OrdersTable'
import { EmptyState, ErrorState, LoadingState } from './OrdersTableState'
import { Pagination } from './Pagination'

type Props = {
  status: StatusFilter
  page: number
  result: OrdersPage | null
  loading: boolean
  error: string
  onStatusChange: (status: StatusFilter) => void
  onRefresh: () => void
  onPrevious: () => void
  onNext: () => void
}

export function OrdersCard({ status, page, result, loading, error, onStatusChange, onRefresh, onPrevious, onNext }: Props) {
  const pageCount = result?.totalPages ?? (result?.totalCount !== undefined ? Math.ceil(result.totalCount / PAGE_SIZE) : undefined)
  const canGoNext = result?.hasNextPage ?? (pageCount !== undefined ? page < pageCount : (result?.items.length ?? 0) === PAGE_SIZE)
  const rangeStart = result?.items.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const rangeEnd = result?.items.length ? rangeStart + result.items.length - 1 : 0

  return (
    <section className="orders-card" aria-labelledby="orders-title">
      <div className="card-header">
        <div className="card-title-wrap">
          <div className="section-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 3.75h7l4 4V20a.75.75 0 0 1-.75.75h-10.5A.75.75 0 0 1 6 20V4.5a.75.75 0 0 1 .75-.75Z" /><path d="M14 4v4h4M9 12h6M9 16h6" /></svg></div>
          <div><h2 id="orders-title">רשימת הזמנות</h2><p>צפייה ומעקב אחר הזמנות הספקים</p></div>
        </div>
        <button className="refresh-button" type="button" onClick={onRefresh} disabled={loading}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.8 9A7 7 0 0 1 18 6.5L20 12M4 12l2 5.5A7 7 0 0 0 18.2 15" /></svg>רענון
        </button>
      </div>

      <StatusFilters status={status} onChange={onStatusChange} />

      <div className="table-wrap" aria-live="polite">
        {loading
          ? <LoadingState />
          : error
            ? <ErrorState error={error} onRetry={onRefresh} />
            : result?.items.length === 0
              ? <EmptyState status={status} onShowAll={() => onStatusChange('all')} />
              : <OrdersTable orders={result?.items ?? []} />}
      </div>

      {!loading && !error && (result?.items.length ?? 0) > 0 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          totalCount={result?.totalCount}
          canGoNext={canGoNext}
          onPrevious={onPrevious}
          onNext={onNext}
        />
      )}
    </section>
  )
}
