import { PAGE_SIZE, STATUS_OPTIONS } from '../orders'
import type { StatusFilter } from '../types'

type Props = {
  status: StatusFilter
  onChange: (status: StatusFilter) => void
}

export function StatusFilters({ status, onChange }: Props) {
  return (
    <div className="filters-row">
      <div className="filter-label"><span className="filter-icon" aria-hidden="true">☷</span> סינון לפי סטטוס</div>
      <div className="status-filters" role="group" aria-label="סינון הזמנות לפי סטטוס">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`filter-chip${status === option.value ? ' active' : ''}`}
            aria-pressed={status === option.value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <span className="page-size-note">עד {PAGE_SIZE} הזמנות בעמוד</span>
    </div>
  )
}
