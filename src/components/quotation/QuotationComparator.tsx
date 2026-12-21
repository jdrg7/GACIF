import { Badge } from '../ui/Badge'
import { SERVICE_LEVEL_LABEL, TRANSPORT_LABEL } from '../../utils/constants'
import { formatCurrency, formatDate, formatPercentage } from '../../utils/formatters'
import type { Quotation } from '../../types/quotation'

interface MetricRow {
  label: string
  render: (quotation: Quotation) => string
  value?: (quotation: Quotation) => number
  better?: 'min' | 'max'
  emphasize?: boolean
}

const ROWS: MetricRow[] = [
  { label: 'Estado', render: (q) => q.status },
  {
    label: 'Transporte',
    render: (q) =>
      `${TRANSPORT_LABEL[q.transport_type]}${
        q.transport_type === 'AEREO' ? ` · ${SERVICE_LEVEL_LABEL[q.service_level]}` : ''
      }${q.scenario_chosen ? '' : ' (sugerido)'}`,
  },
  {
    label: 'Otro modo',
    render: (q) => {
      const other = q.scenarios?.find((s) => s.transport_type !== q.transport_type)
      if (!other) return 'No disponible'
      const diff = Number(other.total_cost) - Number(q.total_cost)
      return `${TRANSPORT_LABEL[other.transport_type]} ${formatCurrency(Number(other.total_cost))} (${
        diff >= 0 ? '+' : '-'
      }${formatCurrency(Math.abs(diff))})`
    },
  },
  { label: 'FOB', render: (q) => formatCurrency(Number(q.fob)) },
  { label: 'Seguro', render: (q) => formatCurrency(Number(q.insurance)) },
  { label: 'Subtotal consolidador', render: (q) => formatCurrency(Number(q.subtotal_consolidator)), value: (q) => Number(q.subtotal_consolidator), better: 'min' },
  { label: 'CIF', render: (q) => formatCurrency(Number(q.cif)), value: (q) => Number(q.cif), better: 'min', emphasize: true },
  { label: 'Subtotal agente aduanero', render: (q) => formatCurrency(Number(q.subtotal_customs_agent)), value: (q) => Number(q.subtotal_customs_agent), better: 'min' },
  { label: 'Costo total', render: (q) => formatCurrency(Number(q.total_cost)), value: (q) => Number(q.total_cost), better: 'min', emphasize: true },
  { label: 'Nacionalización', render: (q) => formatPercentage(Number(q.nationalization_percentage)) },
  { label: 'Creada', render: (q) => formatDate(q.created_at) },
]

interface QuotationComparatorProps {
  quotations: Quotation[]
  onSelect: (quotation: Quotation) => void
}

interface RowVerdict {
  bestId: string
  bestValue: number
}

function verdictForRow(row: MetricRow, quotations: Quotation[]): RowVerdict | null {
  if (!row.value || !row.better || quotations.length === 0) return null
  const values = row.value
  let bestQuotation = quotations[0]!
  let bestValue = values(bestQuotation)
  for (const quotation of quotations.slice(1)) {
    const value = values(quotation)
    if ((row.better === 'min' && value < bestValue) || (row.better === 'max' && value > bestValue)) {
      bestValue = value
      bestQuotation = quotation
    }
  }
  // Empate: nadie destaca en esta métrica.
  const tieCount = quotations.filter((q) => values(q) === bestValue).length
  return tieCount > 1 ? null : { bestId: bestQuotation.id, bestValue }
}

export function QuotationComparator({ quotations, onSelect }: QuotationComparatorProps) {
  if (quotations.length === 0) {
    return <p className="rounded-2xl border border-gaci-border bg-white px-4 py-10 text-center text-sm text-gaci-muted">No hay cotizaciones para esta oportunidad</p>
  }

  const totalCosts = quotations.map((q) => ({ id: q.id, reference: q.reference_number, price: Number(q.total_cost) }))
  const sorted = [...totalCosts].sort((a, b) => a.price - b.price)
  const recommended = quotations.length > 1 ? sorted[0] : null
  const runnerUp = quotations.length > 1 ? sorted[1] : null
  const savings = recommended && runnerUp ? runnerUp.price - recommended.price : 0
  const savingsPct = recommended && runnerUp && runnerUp.price > 0 ? (savings / runnerUp.price) * 100 : 0

  const verdicts = new Map(ROWS.map((row) => [row.label, verdictForRow(row, quotations)]))

  return (
    <div className="flex flex-col gap-4">
      {recommended && runnerUp && (
        <div className="rounded-2xl border border-brand-green-action/15 bg-brand-green/45 p-4 text-sm text-brand-black sm:p-5">
          <span className="font-semibold">Recomendada: {recommended.reference}</span> — costo total más bajo (
          {formatCurrency(recommended.price)}), {formatCurrency(savings)} ({formatPercentage(savingsPct)}) menos que la
          siguiente mejor opción ({runnerUp.reference}). En cada tarjeta, lo resaltado en verde indica en qué métrica
          gana esa cotización; el resto muestra cuánto le falta para igualar al mejor.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {quotations.map((quotation) => {
          const isRecommended = recommended?.id === quotation.id

          return (
            <div
              key={quotation.id}
              className={`flex flex-col gap-3 rounded-2xl border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] transition-shadow sm:p-5 ${
                isRecommended ? 'border-brand-green-action/50 ring-2 ring-brand-green/70' : 'border-gaci-border'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  className="flex flex-col items-start gap-1 rounded-lg text-left text-brand-black hover:text-brand-green-action focus-visible:outline-2 focus-visible:outline-brand-green-action"
                  onClick={() => onSelect(quotation)}
                >
                  <span className="font-medium">{quotation.reference_number}</span>
                  <Badge status={quotation.status} />
                </button>
                {isRecommended && (
                  <span className="shrink-0 rounded-full bg-brand-green-action px-2.5 py-1 text-[10px] font-semibold text-white">
                    Mejor opción
                  </span>
                )}
              </div>

              <dl className="flex flex-col gap-1.5 text-sm">
                {ROWS.map((row) => {
                  const verdict = verdicts.get(row.label) ?? null
                  const isWinner = verdict?.bestId === quotation.id
                  const hasVerdict = row.value !== undefined && verdict !== null
                  const gap = hasVerdict && !isWinner ? Math.abs(row.value!(quotation) - verdict!.bestValue) : 0

                  return (
                    <div
                      key={row.label}
                      className={`flex items-baseline justify-between gap-2 rounded-lg px-2 py-1 ${
                        isWinner ? 'bg-brand-green/45' : ''
                      }`}
                    >
                      <dt className="text-gaci-muted">{row.label}</dt>
                      <dd className={`text-right text-brand-black ${row.emphasize ? 'font-semibold' : ''} ${isWinner ? 'text-brand-green-action' : ''}`}>
                        {row.render(quotation)}
                        {isWinner && ' ✓'}
                        {hasVerdict && !isWinner && gap > 0 && (
                          <span className="ml-1.5 text-[10px] text-gaci-muted">(+{formatCurrency(gap)} vs. mejor)</span>
                        )}
                      </dd>
                    </div>
                  )
                })}
              </dl>
            </div>
          )
        })}
      </div>
    </div>
  )
}
