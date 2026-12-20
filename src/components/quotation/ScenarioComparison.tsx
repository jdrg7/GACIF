import { useState } from 'react'
import { Button } from '../ui/Button'
import { Select } from '../ui/Select'
import { SERVICE_LEVEL_LABEL, ServiceLevel, TRANSPORT_LABEL, TransportType } from '../../utils/constants'
import { formatQuotationCurrency } from '../../utils/formatters'
import type { QuotationDetail, QuotationScenario } from '../../types/quotation'

const LB_PER_KG = 2.2046

const MODE_ORDER: TransportType[] = [TransportType.AEREO, TransportType.MARITIMO]

const SERVICE_LEVEL_OPTIONS = [
  { value: ServiceLevel.REGULAR, label: SERVICE_LEVEL_LABEL.REGULAR },
  { value: ServiceLevel.PRIORITY, label: `${SERVICE_LEVEL_LABEL.PRIORITY} (envío prioritario)` },
]

interface ScenarioComparisonProps {
  quotation: QuotationDetail
  displayCurrency: 'USD' | 'HNL'
  canEdit: boolean
  /** true una vez enviada: ya no se recalcula con tarifas nuevas. */
  isFrozen: boolean
  isBusy: boolean
  error?: string | null
  selectedTransportType: TransportType
  onPreviewSelect: (transportType: TransportType) => void
  onSelect: (transportType: TransportType) => void
  onChangeServiceLevel: (serviceLevel: ServiceLevel) => void
}

interface RowProps {
  label: string
  value: string
}

function Row({ label, value }: RowProps) {
  return (
    <div className="flex justify-between gap-3 py-1 text-xs sm:text-sm">
      <span className="text-gaci-muted">{label}</span>
      <span className="text-right font-medium text-brand-black">{value}</span>
    </div>
  )
}

// El aéreo cobra por el mayor entre peso real y volumétrico; el marítimo, por volumen o por peso.
function loadRows(scenario: QuotationScenario, quotation: QuotationDetail): RowProps[] {
  if (scenario.transport_type === TransportType.AEREO) {
    const real = Number(quotation.total_weight_kg)
    const volumetric = Number(scenario.volumetric_weight_lb) / LB_PER_KG
    return [
      { label: 'Peso real / volumétrico', value: `${real.toFixed(2)} / ${volumetric.toFixed(2)} kg` },
      {
        label: 'Peso cobrable',
        value: `${Number(scenario.chargeable_weight_kg).toFixed(2)} kg (${volumetric > real ? 'volumétrico' : 'real'})`,
      },
    ]
  }
  return [
    {
      label: 'Volumen / peso',
      value: `${Number(quotation.total_volume_cft).toFixed(2)} CFT / ${Number(quotation.total_weight_lb).toFixed(2)} lb`,
    },
  ]
}

export function ScenarioComparison({
  quotation,
  displayCurrency,
  canEdit,
  isFrozen,
  isBusy,
  error,
  selectedTransportType,
  onPreviewSelect,
  onSelect,
  onChangeServiceLevel,
}: ScenarioComparisonProps) {
  const formatAmount = (amountUsd: number) =>
    formatQuotationCurrency(amountUsd, displayCurrency, Number(quotation.exchange_rate))
  const [referencePercentage, setReferencePercentage] = useState('5')
  const parsedReferencePercentage = Number(referencePercentage)
  const validReferencePercentage =
    referencePercentage.trim() !== '' &&
    Number.isFinite(parsedReferencePercentage) &&
    parsedReferencePercentage >= 0 &&
    parsedReferencePercentage <= 100

  const scenarios = [...quotation.scenarios].sort(
    (a, b) => MODE_ORDER.indexOf(a.transport_type) - MODE_ORDER.indexOf(b.transport_type),
  )
  if (scenarios.length === 0) return null

  const cheapest = scenarios.reduce((best, current) =>
    Number(current.total_cost) < Number(best.total_cost) ? current : best,
  )
  const hasAir = scenarios.some((s) => s.transport_type === TransportType.AEREO)

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-brand-black">Modos de transporte</h3>
          <p className="mt-1 text-xs leading-5 text-gaci-muted">
            {scenarios.length > 1
              ? 'Se calcularon todos los modos con tarifa vigente. Elige con cuál sigue la cotización.'
              : `Solo hay tarifa vigente para el modo ${TRANSPORT_LABEL[scenarios[0]!.transport_type]}.`}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-medium text-gaci-muted sm:text-sm">
          <span>Referencia interna (% FOB)</span>
          <input
            aria-label="Porcentaje de referencia comercial"
            type="number"
            min="0"
            max="100"
            step="0.1"
            value={referencePercentage}
            onKeyDown={(event) => {
              const navigationKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
              const isShortcut = event.ctrlKey || event.metaKey || event.altKey
              if (!isShortcut && !navigationKeys.includes(event.key) && !/^[0-9.]$/.test(event.key)) {
                event.preventDefault()
              }
            }}
            onPaste={(event) => {
              if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(event.clipboardData.getData('text').trim())) {
                event.preventDefault()
              }
            }}
            onChange={(event) => {
              const nextValue = event.target.value
              if (nextValue.startsWith('-') || (nextValue !== '' && Number(nextValue) < 0)) {
                setReferencePercentage('0')
                return
              }
              const [integerPart = '', ...decimalParts] = nextValue.replace(/[^\d.]/g, '').split('.')
              setReferencePercentage(decimalParts.length > 0 ? `${integerPart}.${decimalParts.join('')}` : integerPart)
            }}
            className="h-10 w-20 rounded-xl border border-gaci-border bg-white px-2 text-right text-sm text-brand-black outline-none transition-shadow focus:border-brand-green-action focus:ring-4 focus:ring-brand-green/60"
          />
          <span>%</span>
        </label>
        {hasAir && (
          <div className="w-56">
            <Select
              label="Nivel de servicio aéreo"
              options={SERVICE_LEVEL_OPTIONS}
              value={quotation.service_level}
              disabled={!canEdit || isBusy}
              onChange={(event) => onChangeServiceLevel(event.target.value as ServiceLevel)}
            />
          </div>
        )}
      </div>

      {error && <p role="alert" className="rounded-xl bg-gaci-danger/10 px-3 py-2 text-sm text-gaci-danger">{error}</p>}

      {isFrozen ? (
        <p className="rounded-xl bg-gaci-background px-3.5 py-3 text-xs leading-5 text-gaci-muted">
          Cotización enviada: el modo elegido, las tarifas y el tipo de cambio quedaron congelados.
        </p>
      ) : (
        !quotation.scenario_chosen &&
        scenarios.length > 1 && (
          <p className="rounded-xl bg-gaci-warning/10 px-3.5 py-3 text-xs leading-5 text-gaci-warning">
            El modo elegido es solo una sugerencia (el más barato). Confírmalo o elige otro antes de enviar la
            cotización.
          </p>
        )
      )}

      <div className="grid gap-4 sm:grid-cols-2" role="radiogroup" aria-label="Modo de transporte">
        {scenarios.map((scenario) => {
          const isSelected = scenario.transport_type === quotation.transport_type
          const isPendingSelection = selectedTransportType === scenario.transport_type
          const needsConfirmation = isPendingSelection && (!quotation.scenario_chosen || !isSelected)
          const isCheapest = scenario.id === cheapest.id
          const difference = Number(scenario.total_cost) - Number(cheapest.total_cost)
          const differencePct = Number(cheapest.total_cost) > 0 ? (difference / Number(cheapest.total_cost)) * 100 : 0
          const fobReferenceAmount = Number(quotation.fob) * parsedReferencePercentage / 100
          const freightAndCustomsCost =
            Number(scenario.subtotal_consolidator) + Number(scenario.subtotal_customs_agent)
          const excessAmount = freightAndCustomsCost - fobReferenceAmount
          const exceedsReference = excessAmount > 0

          return (
            <div
              key={scenario.id}
              role="radio"
              aria-checked={isPendingSelection}
              tabIndex={0}
              onClick={() => canEdit && onPreviewSelect(scenario.transport_type)}
              onKeyDown={(event) => {
                if (canEdit && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault()
                  onPreviewSelect(scenario.transport_type)
                }
              }}
              className={`flex flex-col gap-3 rounded-2xl border p-4 transition-all duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-green/60 sm:p-5 ${
                canEdit ? 'cursor-pointer' : 'cursor-default'
              } ${
                isPendingSelection ? 'border-brand-green-action bg-brand-green/15 ring-1 ring-brand-green-action/40' : 'border-gaci-border hover:-translate-y-0.5 hover:border-brand-green-action/50 hover:shadow-md'
              }`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-semibold text-brand-black">{TRANSPORT_LABEL[scenario.transport_type]}</span>
                {isPendingSelection && (
                  <span className="rounded-full bg-brand-green/70 px-2.5 py-1 text-[10px] font-semibold text-brand-green-action">
                    {isSelected
                      ? quotation.scenario_chosen
                        ? 'Elegido'
                        : 'Seleccionado (sugerido)'
                      : 'Seleccionado'}
                  </span>
                )}
                {isCheapest && scenarios.length > 1 && (
                  <span className="rounded-full bg-brand-green/60 px-2.5 py-1 text-[10px] font-semibold text-brand-green-action">
                    Más barato
                  </span>
                )}
                {scenario.transport_type === TransportType.AEREO && quotation.service_level === ServiceLevel.PRIORITY && (
                  <span className="rounded-full bg-gaci-warning/10 px-2.5 py-1 text-[10px] font-semibold text-gaci-warning">Priority</span>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-gaci-muted">Costo total</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-brand-black">{formatAmount(Number(scenario.total_cost))}</p>
                {!isCheapest && difference > 0 && (
                  <p className="mt-1 text-xs text-gaci-muted">
                    +{formatAmount(difference)} ({differencePct.toFixed(1)}%) más caro que{' '}
                    {TRANSPORT_LABEL[cheapest.transport_type]}
                  </p>
                )}
              </div>

              <div className="border-t border-gaci-border pt-2">
                <Row label="Flete y cargos del consolidador" value={formatAmount(Number(scenario.subtotal_consolidator))} />
                <Row label="Agente aduanero (sin ISV)" value={formatAmount(Number(scenario.subtotal_customs_agent))} />
                {loadRows(scenario, quotation).map((row) => (
                  <Row key={row.label} label={row.label} value={row.value} />
                ))}
              </div>

              <div
                className={`rounded-md px-3 py-2 text-xs ${
                  !validReferencePercentage
                    ? 'bg-gaci-background text-brand-black'
                    : exceedsReference
                      ? 'bg-gaci-warning/10 text-gaci-warning'
                      : 'bg-brand-green/45 text-brand-green-action'
                }`}
              >
                <p className="font-medium">Referencia comercial interna</p>
                {validReferencePercentage ? (
                  <>
                    <p className="mt-1">
                      Límite de referencia ({parsedReferencePercentage}% del FOB): {formatAmount(fobReferenceAmount)}
                    </p>
                    <p>Flete del consolidador + agente aduanero: {formatAmount(freightAndCustomsCost)}</p>
                    <p className="mt-1 font-medium">
                      {exceedsReference
                        ? `El flete y el agente superan el límite por ${formatAmount(excessAmount)}. Comercial puede revisar el porcentaje.`
                        : `El flete y el agente están dentro del ${parsedReferencePercentage}% del FOB.`}
                    </p>
                  </>
                ) : (
                  <p className="mt-1">Ingresa un porcentaje válido igual o mayor que 0.</p>
                )}
                <p className="mt-1 text-current/80">Referencia para uso interno de Comercial; no modifica el precio de venta.</p>
              </div>

              {canEdit && needsConfirmation && (
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={(event) => {
                    event.stopPropagation()
                    onSelect(scenario.transport_type)
                  }}
                >
                  Confirmar este modo
                </Button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
