type Props = {
  page: number
  pageCount?: number
  rangeStart: number
  rangeEnd: number
  totalCount?: number
  canGoNext: boolean
  onPrevious: () => void
  onNext: () => void
}

export function Pagination({ page, pageCount, rangeStart, rangeEnd, totalCount, canGoNext, onPrevious, onNext }: Props) {
  return (
    <footer className="table-footer">
      <span className="results-count">
        מציג <strong>{rangeStart}–{rangeEnd}</strong>
        {totalCount !== undefined && <> מתוך <strong>{totalCount}</strong></>} הזמנות
      </span>
      <nav className="pagination" aria-label="דפדוף בין עמודי ההזמנות">
        <button type="button" className="page-arrow" aria-label="העמוד הקודם" disabled={page <= 1} onClick={onPrevious}>‹</button>
        <span className="page-indicator">עמוד <strong>{page}</strong>{pageCount !== undefined && <> מתוך {Math.max(pageCount, 1)}</>}</span>
        <button type="button" className="page-arrow" aria-label="העמוד הבא" disabled={!canGoNext} onClick={onNext}>›</button>
      </nav>
    </footer>
  )
}
