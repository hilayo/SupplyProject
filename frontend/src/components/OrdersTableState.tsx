import type { StatusFilter } from '../types'

export function LoadingState() {
  return (
    <div className="loading-state" role="status" aria-label="טוען הזמנות">
      <div className="loading-heading"><span /><span /><span /><span /><span /></div>
      {[0, 1, 2, 3, 4].map((row) => <div className="skeleton-row" key={row}><i /><i /><i /><i /><i /></div>)}
      <p>טוענים את ההזמנות שלך…</p>
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="state-panel error-state" role="alert">
      <div className="state-symbol">!</div>
      <h3>לא הצלחנו לטעון את ההזמנות</h3>
      <p>{error}</p>
      <button className="primary-button" type="button" onClick={onRetry}>לנסות שוב</button>
    </div>
  )
}

export function EmptyState({ status, onShowAll }: { status: StatusFilter; onShowAll: () => void }) {
  return (
    <div className="state-panel empty-state">
      <div className="empty-illustration" aria-hidden="true"><span className="empty-box">▱</span><span className="empty-spark">✦</span></div>
      <h3>אין הזמנות להצגה</h3>
      <p>{status === 'all' ? 'עדיין לא התקבלו הזמנות.' : 'לא נמצאו הזמנות בסטטוס שבחרת.'}</p>
      {status !== 'all' && <button className="text-button" type="button" onClick={onShowAll}>הצגת כל ההזמנות</button>}
    </div>
  )
}
