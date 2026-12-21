import { Badge } from '../ui/Badge'
import { formatDate } from '../../utils/formatters'
import type { AuditStateChange } from '../../types/quotation'

interface StateTimelineProps {
  changes: AuditStateChange[]
}

export function StateTimeline({ changes }: StateTimelineProps) {
  if (changes.length === 0) {
    return <p className="rounded-xl bg-gaci-background px-3 py-4 text-sm text-gaci-muted">Sin cambios de estado registrados</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {changes.map((change) => (
        <li key={change.id} className="flex items-start gap-3 text-sm">
          <div className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-green-action ring-4 ring-brand-green/50" />
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <Badge status={change.from_status} />
              <span className="text-gaci-muted">→</span>
              <Badge status={change.to_status} />
            </div>
            <span className="text-xs text-gaci-muted">{formatDate(change.changed_at)}</span>
            {change.reason && <span className="text-brand-black/80">{change.reason}</span>}
          </div>
        </li>
      ))}
    </ul>
  )
}
