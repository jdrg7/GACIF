import { formatPercentage, formatQuotationCurrency } from '../../utils/formatters'
import { CostCategory, type QuotationDetail } from '../../types/quotation'

interface CostBreakdownProps {
  quotation: QuotationDetail
  displayCurrency: 'USD' | 'HNL'
}

interface RowProps {
  label: string
  value: string
  emphasize?: boolean
  muted?: boolean
}

function Row({ label, value, emphasize, muted }: RowProps) {
  return (
    <div className="flex justify-between gap-3 py-0.5">
      <span className={muted ? 'text-gaci-muted' : emphasize ? 'font-semibold text-brand-black' : 'text-gaci-muted'}>{label}</span>
      <span className={muted ? 'text-gaci-muted' : emphasize ? 'font-semibold text-brand-black' : 'text-brand-black'}>{value}</span>
    </div>
  )
}

export function CostBreakdown({ quotation, displayCurrency }: CostBreakdownProps) {
  const formatAmount = (amount: number) =>
    formatQuotationCurrency(amount, displayCurrency, Number(quotation.exchange_rate))
  const fob = Number(quotation.fob)
  const insurance = Number(quotation.insurance)
  const other = Number(quotation.other_international_costs)
  const subtotalConsolidator = Number(quotation.subtotal_consolidator)
  const cif = Number(quotation.cif)
  const subtotalAgent = Number(quotation.subtotal_customs_agent)
  const totalCost = Number(quotation.total_cost)
  const nationalizationBase = Number(quotation.nationalization_base)
  const nationalizationPercentage = Number(quotation.nationalization_percentage)

  // subtotal_customs_agent ya viene del backend SIN el impuesto (is_tax) incluido.
  const taxAmount = quotation.cost_details
    .filter((line) => line.category === CostCategory.CUSTOMS_AGENT && line.is_tax)
    .reduce((sum, line) => sum + Number(line.amount_usd), 0)

  return (
    <div className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-5">
      <h3 className="mb-4 text-sm font-semibold text-brand-black">Resumen financiero</h3>

      <div className="flex flex-col gap-4 text-sm">
        <section className="rounded-xl bg-gaci-background px-3.5 py-3 text-xs">
          <h4 className="mb-1 font-semibold uppercase tracking-wide text-gaci-muted">Referencia CIF</h4>
          <Row label="FOB" value={formatAmount(fob)} muted />
          <Row label="Seguro" value={formatAmount(insurance)} muted />
          {other > 0 && <Row label="Otros costos internacionales" value={formatAmount(other)} muted />}
          <Row label="Flete y cargos del consolidador" value={formatAmount(subtotalConsolidator)} muted />
          <Row label="CIF" value={formatAmount(cif)} />
          <p className="mt-2 leading-5 text-gaci-muted">
            El CIF (y el FOB, Seguro y Otros costos que lo componen) solo son la base para calcular el impuesto y el
            % de nacionalización — no se suman al costo total.
          </p>
        </section>

        <section>
          <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gaci-muted">Costo total</h4>
          <Row label="Flete y cargos del consolidador" value={formatAmount(subtotalConsolidator)} />
          <Row label="Honorarios, almacenaje, flete terrestre y demás cargos" value={formatAmount(subtotalAgent)} />
          {taxAmount > 0 && (
            <Row label="Impuesto (ISV) — informativo, no se suma al total" value={formatAmount(taxAmount)} muted />
          )}
        </section>

        <section className="rounded-xl border border-brand-green-action/10 bg-brand-green/55 px-3.5 py-3">
          <Row label="Costo total" value={formatAmount(totalCost)} emphasize />
        </section>

        <section className="flex flex-col gap-1 border-t border-gaci-border pt-3 text-xs">
          <Row label="Base de nacionalización (FOB + flete)" value={formatAmount(nationalizationBase)} muted />
          <Row label="% Nacionalización" value={formatPercentage(nationalizationPercentage)} muted />
        </section>
      </div>
    </div>
  )
}
