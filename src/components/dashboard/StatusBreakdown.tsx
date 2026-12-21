import { QuotationStatus } from '../../utils/constants'

interface StatusBreakdownProps {
  counts: Record<string, number>
}

function formatStatus(status: string) {
  return status.replaceAll('_', ' ').toLocaleLowerCase('es-HN').replace(/^\p{L}/u, (letter) => letter.toLocaleUpperCase('es-HN'))
}

export function StatusBreakdown({ counts }: StatusBreakdownProps) {
  const activeStatuses = Object.values(QuotationStatus)
    .map((status) => ({ status, count: counts[status] ?? 0 }))
    .filter(({ count }) => count > 0)
  const maxCount = Math.max(1, ...activeStatuses.map(({ count }) => count))

  if (!activeStatuses.length) {
    return <p className="py-8 text-center text-sm text-gaci-muted">Aún no hay actividad para resumir.</p>
  }

  return (
    <div className="flex flex-col gap-4">
      {activeStatuses.map(({ status, count }) => (
        <div key={status} className="flex items-center gap-3">
          <span className="w-28 shrink-0 truncate text-xs font-medium text-brand-black sm:w-32">{formatStatus(status)}</span>
          <div
            className="h-2.5 flex-1 overflow-hidden rounded-full bg-gaci-background"
            role="progressbar"
            aria-label={`Cotizaciones ${formatStatus(status)}`}
            aria-valuemin={0}
            aria-valuemax={maxCount}
            aria-valuenow={count}
          >
            <div
              className="h-full rounded-full bg-brand-green-action transition-[width] duration-500"
              style={{ width: `${(count / maxCount) * 100}%` }}
            />
          </div>
          <span className="flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full bg-brand-green/45 px-2 text-xs font-semibold text-brand-black">
            {count}
          </span>
        </div>
      ))}
    </div>
  )
}
