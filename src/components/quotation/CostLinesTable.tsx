import { formatQuotationCurrency } from '../../utils/formatters'
import { CostCategory, type QuotationCostDetail } from '../../types/quotation'

const BASIS_TEXT: Record<string, { label: string; unit: string }> = {
  KG: { label: 'peso real', unit: 'kg' },
  VOL_KG: { label: 'peso volumétrico', unit: 'kg' },
  LB: { label: 'peso real', unit: 'lb' },
  VOL_LB: { label: 'peso volumétrico', unit: 'lb' },
  CFT: { label: 'volumen', unit: 'CFT' },
}

// Qué base cobró la línea del consolidador (volumen o peso) o si aplicó el cobro mínimo.
function basisNote(line: QuotationCostDetail): string | null {
  if (line.category !== CostCategory.CONSOLIDATOR || !line.calculation_basis) return null
  const info = BASIS_TEXT[line.calculation_basis]
  if (!info) return null

  const candidates = line.calculation_snapshot?.candidates
  const amount = Number(line.original_amount)
  if (candidates && candidates.length > 0 && candidates.every((c) => c.rate * c.quantity < amount - 0.0001)) {
    return 'Cobro mínimo'
  }

  const quantity = line.basis_value ? Number(line.basis_value) : null
  return `Por ${info.label}${quantity !== null ? ` · ${quantity.toFixed(2)} ${info.unit}` : ''}`
}

interface CostLinesTableProps {
  lines: QuotationCostDetail[]
  subtotal: number
  displayCurrency: 'USD' | 'HNL'
  exchangeRate: number
}

export function CostLinesTable({ lines, subtotal, displayCurrency, exchangeRate }: CostLinesTableProps) {
  if (lines.length === 0) {
    return <p className="rounded-xl bg-gaci-background px-3 py-4 text-sm text-gaci-muted">Sin líneas de costo disponibles.</p>
  }

  return (
    <table className="w-full text-sm">
      <tbody>
        {lines.map((line) => (
          <tr key={line.id} className="border-b border-gaci-border/70 last:border-0">
            <td className="py-1.5 pr-3">
              {line.component_name}
              {line.calculation_snapshot?.estimated === true && (
                <span
                  className="ml-2 inline-flex rounded-full bg-gaci-info/10 px-2 py-0.5 text-[10px] font-semibold text-gaci-info"
                  title="Estimación interna para referencia comercial"
                >
                  Estimado
                </span>
              )}
              {line.is_manual_override && (
                <span className="ml-2 inline-flex rounded-full bg-gaci-warning/10 px-2 py-0.5 text-[10px] font-semibold text-gaci-warning">
                  Override
                </span>
              )}
              {line.is_tax && (
                <span className="ml-2 inline-flex rounded-full bg-gaci-background px-2 py-0.5 text-[10px] font-medium text-gaci-muted">
                  Impuesto, no se suma
                </span>
              )}
              {basisNote(line) && <span className="mt-0.5 block text-xs text-gaci-muted">{basisNote(line)}</span>}
            </td>
            <td className="py-1.5 text-right font-medium">
              {formatQuotationCurrency(Number(line.amount_usd), displayCurrency, exchangeRate)}
            </td>
          </tr>
        ))}
        <tr>
          <td className="pt-3 font-semibold text-brand-black">Subtotal</td>
          <td className="pt-3 text-right font-semibold text-brand-black">
            {formatQuotationCurrency(subtotal, displayCurrency, exchangeRate)}
          </td>
        </tr>
      </tbody>
    </table>
  )
}
