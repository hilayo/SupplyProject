import { useEffect, useState } from 'react'
import './App.css'
import { fetchOrders } from './api'
import { OrdersCard } from './components/OrdersCard'
import { PageHeader } from './components/PageHeader'
import type { OrdersPage, StatusFilter } from './types'

function App() {
  const [status, setStatus] = useState<StatusFilter>('all')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState<OrdersPage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void fetchOrders(status, page, controller.signal).then((orders) => {
      setResult(orders)
      setError('')
    }).catch((cause: unknown) => {
      if (controller.signal.aborted) return
      setError(cause instanceof Error ? cause.message : 'אירעה שגיאה לא צפויה.')
      setResult(null)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })
    return () => controller.abort()
  }, [page, status, refreshKey])

  function beginLoad() {
    setLoading(true)
    setError('')
  }

  function refresh() {
    beginLoad()
    setRefreshKey((key) => key + 1)
  }

  function changeStatus(value: StatusFilter) {
    beginLoad()
    if (value === status && page === 1) setRefreshKey((key) => key + 1)
    setStatus(value)
    setPage(1)
  }

  return (
    <div className="app-shell" dir="rtl">
      <main className="content">
        <PageHeader />
        <OrdersCard
          status={status}
          page={page}
          result={result}
          loading={loading}
          error={error}
          onStatusChange={changeStatus}
          onRefresh={refresh}
          onPrevious={() => {
            beginLoad()
            setPage((current) => Math.max(1, current - 1))
          }}
          onNext={() => {
            beginLoad()
            setPage((current) => current + 1)
          }}
        />
        <p className="footer-note"><span className="secure-icon" aria-hidden="true">◆</span> נתוני הרכש שלך מסונכרנים ומאובטחים</p>
      </main>
    </div>
  )
}

export default App
