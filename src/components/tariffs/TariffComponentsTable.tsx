import { ChevronDown, CirclePlus, Pencil, ReceiptText, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { Button } from '../ui/Button'
import { EmptyState } from '../shared/EmptyState'
import { Table } from '../ui/Table'
import type { TariffComponent } from '../../types/tariff'
import { CalculationType } from '../../utils/constants'

interface TariffComponentsTableProps {
  components: TariffComponent[]
  onEdit: (component: TariffComponent) => void
  onDelete: (component: TariffComponent) => void
  onAdd: () => void
  canEdit?: boolean
}

const TYPE_LABELS: Record<CalculationType, string> = {
  [CalculationType.FIXED]: 'Monto fijo',
  [CalculationType.PER_KG]: 'Por kilogramo',
  [CalculationType.PER_LB]: 'Por libra',
  [CalculationType.PER_CFT]: 'Por pie cúbico',
  [CalculationType.PER_VALUE]: 'Por valor',
  [CalculationType.MAX_OF]: 'Mayor base',
  [CalculationType.RANGE_KG]: 'Tramos por kg',
  [CalculationType.RANGE_LB]: 'Tramos por lb',
  [CalculationType.RANGE_CFT]: 'Tramos por CFT',
  [CalculationType.RANGE_VALUE]: 'Tramos por valor',
}

const SURFACE = 'rounded-2xl border border-gaci-border bg-white shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)]'

function ComponentName({ component }: { component: TariffComponent }) {
  return (
    <div className="min-w-0">
      <p className="font-semibold text-brand-black">{component.name}</p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {component.calculation_metadata && <span className="rounded-full bg-brand-green/40 px-2 py-0.5 text-[10px] font-semibold text-brand-green-action">Estimación GACI</span>}
        {component.is_tax && <span className="rounded-full bg-gaci-warning/10 px-2 py-0.5 text-[10px] font-semibold text-gaci-warning">Impuesto informativo</span>}
        {component.service_level && <span className="rounded-full bg-gaci-background px-2 py-0.5 text-[10px] font-semibold text-gaci-muted">Solo {component.service_level === 'PRIORITY' ? 'Priority' : 'Regular'}</span>}
      </div>
    </div>
  )
}

function ComponentMethod({ component }: { component: TariffComponent }) {
  const candidates = component.basis_candidates ?? []
  return (
    <div className="text-xs text-brand-black">
      <span className="font-medium">{TYPE_LABELS[component.calculation_type]}</span>
      {candidates.length > 0 && (
        <span className="mt-1 block max-w-sm text-[11px] leading-5 text-gaci-muted">
          Mayor entre {candidates.map((candidate) => `${candidate.basis} × ${candidate.rate}`).join(' · ')}
        </span>
      )}
      {component.calculation_type.startsWith('RANGE_') && component.tariff_ranges && (
        <span className="mt-1 block text-[11px] text-gaci-muted">{component.tariff_ranges.length} tramo{component.tariff_ranges.length === 1 ? '' : 's'} configurado{component.tariff_ranges.length === 1 ? '' : 's'}</span>
      )}
    </div>
  )
}

export function TariffComponentsTable({ components, onEdit, onDelete, onAdd, canEdit = true }: TariffComponentsTableProps) {
  const sortedComponents = [...components].sort((a, b) => a.sort_order - b.sort_order)
  const [isExpanded, setIsExpanded] = useState(false)
  const contentId = useId()

  return (
    <section className={`${SURFACE} overflow-hidden`}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          aria-controls={contentId}
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="group/header flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-xl px-1 text-left outline-none transition-colors duration-150 hover:bg-gaci-background/60 focus-visible:ring-2 focus-visible:ring-brand-green-action active:bg-gaci-background"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
            <ReceiptText size={19} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-brand-black">Componentes de la tarifa</span>
            <span className="mt-0.5 block text-xs text-gaci-muted">{components.length} línea{components.length === 1 ? '' : 's'} de costo configurada{components.length === 1 ? '' : 's'}</span>
          </span>
          <ChevronDown size={18} className={`shrink-0 text-gaci-muted transition-transform duration-200 ease-out motion-reduce:transition-none ${isExpanded ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {canEdit && (
          <Button type="button" variant="secondary" onClick={() => { setIsExpanded(true); onAdd() }}>
            <CirclePlus size={16} className="mr-2" aria-hidden="true" />Agregar componente
          </Button>
        )}
      </div>

      <div
        id={contentId}
        aria-hidden={!isExpanded}
        inert={!isExpanded}
        className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 overflow-hidden border-t border-gaci-border">
        {sortedComponents.length === 0 ? (
          <div className="p-3 sm:p-5"><EmptyState message={canEdit ? 'Aún no hay componentes — agrega la primera línea de costo.' : 'Esta tarifa todavía no tiene componentes.'} /></div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table<TariffComponent>
                rows={sortedComponents}
                getRowKey={(component) => component.id}
                columns={[
                  { header: 'Componente', render: (component) => <ComponentName component={component} /> },
                  { header: 'Método de cálculo', render: (component) => <ComponentMethod component={component} /> },
                  { header: 'Orden', render: (component) => <span className="font-mono text-xs tabular-nums text-gaci-muted">{component.sort_order}</span> },
                  ...(canEdit ? [{
                    header: '',
                    render: (component: TariffComponent) => (
                      <div className="flex justify-end gap-1">
                        <button type="button" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action" onClick={() => onEdit(component)}>
                          <Pencil size={14} aria-hidden="true" />Editar
                        </button>
                        <button type="button" aria-label={`Eliminar ${component.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gaci-muted transition-colors hover:bg-gaci-danger/10 hover:text-gaci-danger focus-visible:outline-2 focus-visible:outline-gaci-danger" onClick={() => onDelete(component)}>
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    ),
                  }] : []),
                ]}
              />
            </div>
            <div className="grid gap-3 p-3 md:hidden">
              {sortedComponents.map((component) => (
                <article key={component.id} className="rounded-xl border border-gaci-border p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <ComponentName component={component} />
                    {canEdit && (
                      <div className="flex shrink-0 gap-1">
                        <button type="button" aria-label={`Editar ${component.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-brand-green-action transition-colors hover:bg-brand-green/45" onClick={() => onEdit(component)}><Pencil size={15} aria-hidden="true" /></button>
                        <button type="button" aria-label={`Eliminar ${component.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-gaci-muted transition-colors hover:bg-gaci-danger/10 hover:text-gaci-danger" onClick={() => onDelete(component)}><Trash2 size={15} aria-hidden="true" /></button>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-gaci-border pt-3">
                    <ComponentMethod component={component} />
                    <span className="shrink-0 rounded-lg bg-gaci-background px-2 py-1 text-[10px] font-semibold text-gaci-muted">Orden {component.sort_order}</span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
        </div>
      </div>
    </section>
  )
}
