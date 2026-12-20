import type { QuotationStatus } from '../../utils/constants'

const STATUS_CLASSES: Record<QuotationStatus, string> = {
  BORRADOR: 'bg-brand-gray/25 text-brand-black',
  PENDIENTE: 'bg-gaci-warning/10 text-gaci-warning',
  ENVIADA: 'bg-gaci-info/10 text-gaci-info',
  VIGENTE: 'bg-brand-green/65 text-brand-black',
  GANADA: 'bg-gaci-success/10 text-gaci-success',
  EN_PROCESO: 'bg-gaci-success/10 text-gaci-success',
  ALTERNATIVA: 'bg-brand-green/35 text-brand-green-action',
  CERRADA: 'bg-brand-gray/30 text-brand-black',
  RECHAZADA: 'bg-gaci-danger/10 text-gaci-danger',
  CANCELADA: 'bg-gaci-danger/10 text-gaci-danger',
  ARCHIVADA: 'bg-gaci-background text-gaci-muted',
}

interface BadgeProps {
  status: QuotationStatus
}

export function Badge({ status }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${STATUS_CLASSES[status]}`}>
      {status}
    </span>
  )
}
