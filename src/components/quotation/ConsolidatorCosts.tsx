import { CostLinesTable } from './CostLinesTable'
import { TRANSPORT_LABEL } from '../../utils/constants'
import { CostCategory, type QuotationDetail } from '../../types/quotation'

interface ConsolidatorCostsProps {
  quotation: QuotationDetail
  displayCurrency: 'USD' | 'HNL'
}

export function ConsolidatorCosts({ quotation, displayCurrency }: ConsolidatorCostsProps) {
  const lines = quotation.cost_details.filter((line) => line.category === CostCategory.CONSOLIDATOR)

  return (
    <div className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-5">
      <h3 className="mb-4 text-sm font-semibold text-brand-black">
        Costos del consolidador — {TRANSPORT_LABEL[quotation.transport_type]}
      </h3>
      <CostLinesTable
        lines={lines}
        subtotal={Number(quotation.subtotal_consolidator)}
        displayCurrency={displayCurrency}
        exchangeRate={Number(quotation.exchange_rate)}
      />
    </div>
  )
}
