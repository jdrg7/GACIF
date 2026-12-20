import { CostLinesTable } from './CostLinesTable'
import { formatQuotationCurrency } from '../../utils/formatters'
import { CostCategory, type QuotationDetail } from '../../types/quotation'

interface CustomsAgentCostsProps {
  quotation: QuotationDetail
  displayCurrency: 'USD' | 'HNL'
}

export function CustomsAgentCosts({ quotation, displayCurrency }: CustomsAgentCostsProps) {
  const lines = quotation.cost_details.filter((line) => line.category === CostCategory.CUSTOMS_AGENT)
  const taxAmount = lines.filter((line) => line.is_tax).reduce((sum, line) => sum + Number(line.amount_usd), 0)

  return (
    <div className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-5">
      <h3 className="mb-4 text-sm font-semibold text-brand-black">Costos del agente aduanero</h3>
      <CostLinesTable
        lines={lines}
        subtotal={Number(quotation.subtotal_customs_agent)}
        displayCurrency={displayCurrency}
        exchangeRate={Number(quotation.exchange_rate)}
      />
      {taxAmount > 0 && (
        <p className="mt-3 rounded-lg bg-gaci-background px-3 py-2 text-xs leading-5 text-gaci-muted">
          El subtotal no incluye {formatQuotationCurrency(taxAmount, displayCurrency, Number(quotation.exchange_rate))} de
          impuesto (ISV), mostrado arriba solo de forma informativa.
        </p>
      )}
    </div>
  )
}
