import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, CalendarDays, Globe2, PackageCheck, Plane, Plus, Ship, Truck } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { usePagination } from '../../../hooks/usePagination'
import { usePermissions } from '../../../hooks/usePermissions'
import { consolidatorTariffsService } from '../../../services/tariffs/consolidator-tariffs.service'
import { consolidatorsService } from '../../../services/master-data/consolidators.service'
import { countriesService } from '../../../services/master-data/countries.service'
import { Permission } from '../../../utils/permissions'
import { TransportType, TRANSPORT_LABEL } from '../../../utils/constants'
import { formatDateOnly } from '../../../utils/formatters'
import type { ConsolidatorTariff } from '../../../types/tariff'

const SURFACE = 'rounded-2xl border border-gaci-border bg-white shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)]'

export function ConsolidatorTariffsPage() {
  const navigate = useNavigate()
  const { hasPermission } = usePermissions()
  const { page, limit, setPage } = usePagination()
  const [consolidatorId, setConsolidatorId] = useState('')
  const [transportType, setTransportType] = useState('')

  const { data: consolidators } = useQuery({ queryKey: ['consolidators', { limit: 100 }], queryFn: () => consolidatorsService.list({ limit: 100 }) })
  const { data: countries } = useQuery({ queryKey: ['countries', { limit: 100 }], queryFn: () => countriesService.list({ limit: 100 }) })
  const consolidatorNameById = new Map((consolidators?.data ?? []).map((item) => [item.id, item.name]))
  const countryNameById = new Map((countries?.data ?? []).map((item) => [item.id, item.name]))
  const { data, isLoading } = useQuery({
    queryKey: ['consolidator-tariffs', { page, limit, consolidatorId, transportType }],
    queryFn: () => consolidatorTariffsService.list({ page, limit, consolidator_id: consolidatorId || undefined, transport_type: transportType || undefined }),
  })

  const canEdit = hasPermission(Permission.TARIFF_EDIT)
  const hasFilters = Boolean(consolidatorId || transportType)
  const TransportIcon = (type: TransportType) => type === TransportType.AEREO ? Plane : Ship
  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black"><PackageCheck size={24} strokeWidth={1.7} aria-hidden="true" /></span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">{hasFilters ? 'No encontramos tarifas con esos filtros' : 'Todavía no hay tarifas de consolidador'}</h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">{hasFilters ? 'Prueba con otro consolidador o modalidad para revisar las tarifas disponibles.' : 'Registra una tarifa para configurar costos de transporte y sus componentes.'}</p>
      {hasFilters ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={() => { setConsolidatorId(''); setTransportType(''); setPage(1) }}>Limpiar filtros</Button>
      ) : canEdit ? (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/tariffs/consolidator/new')}><Plus size={16} className="mr-2" aria-hidden="true" />Crear primera tarifa</Button>
      ) : null}
    </div>
  )

  return (
    <PageWrapper title="Tarifas de consolidador" actions={canEdit && <Button onClick={() => navigate('/admin/tariffs/consolidator/new')}><Plus size={17} className="mr-2" aria-hidden="true" />Nueva tarifa</Button>}>
      <div className="flex flex-col gap-4">
        <section className={`${SURFACE} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5`}>
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><Truck size={19} strokeWidth={1.8} aria-hidden="true" /></span>
            <div className="min-w-0"><h2 className="text-sm font-semibold text-brand-black">Catálogo de tarifas</h2><p className="mt-0.5 text-xs text-gaci-muted">{data?.meta.total ?? '—'} tarifas registradas</p></div>
          </div>
          <div className="grid w-full gap-3 sm:max-w-2xl sm:grid-cols-2">
            <Select label="Consolidador" options={[{ value: '', label: 'Todos los consolidadores' }, ...(consolidators?.data ?? []).map((item) => ({ value: item.id, label: item.name }))]} value={consolidatorId} onChange={(event) => { setConsolidatorId(event.target.value); setPage(1) }} />
            <Select label="Modalidad" options={[{ value: '', label: 'Todos los transportes' }, ...Object.values(TransportType).map((type) => ({ value: type, label: TRANSPORT_LABEL[type] }))]} value={transportType} onChange={(event) => { setTransportType(event.target.value); setPage(1) }} />
          </div>
        </section>

        <section aria-label="Lista de tarifas de consolidador" className={`${SURFACE} overflow-hidden p-2 sm:p-3`}>
          <DataTable<ConsolidatorTariff>
            isLoading={isLoading}
            rows={data?.data ?? []}
            getRowKey={(row) => row.id}
            page={data?.meta.page ?? page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={setPage}
            emptyMessage="No hay tarifas de consolidador"
            emptyState={emptyState}
            columns={[
              { header: 'Tarifa', render: (row) => <div className="min-w-44"><p className="font-semibold text-brand-black">{row.name}</p><p className="mt-1 text-xs text-gaci-muted">{consolidatorNameById.get(row.consolidator_id) ?? 'Consolidador'} · {countryNameById.get(row.country_id) ?? 'País'}</p></div> },
              { header: 'Transporte', render: (row) => { const Icon = TransportIcon(row.transport_type); return <span className="inline-flex items-center gap-2 rounded-lg bg-gaci-background px-2.5 py-1.5 text-xs font-semibold text-brand-black"><Icon size={15} className="text-gaci-muted" aria-hidden="true" />{TRANSPORT_LABEL[row.transport_type]}</span> } },
              { header: 'Vigencia', render: (row) => <span className="inline-flex items-start gap-2 text-xs leading-5 text-brand-black"><CalendarDays size={15} className="mt-0.5 shrink-0 text-gaci-muted" aria-hidden="true" /><span>{formatDateOnly(row.valid_from)}<span className="block text-gaci-muted">Hasta {row.valid_until ? formatDateOnly(row.valid_until) : 'indefinida'}</span></span></span> },
              { header: 'Divisor volumétrico', render: (row) => <span className="whitespace-nowrap font-mono text-xs tabular-nums text-brand-black">{Number(row.volumetric_divisor).toLocaleString('es-HN')} <span className="font-sans text-gaci-muted">in³/lb</span></span> },
              { header: 'Estado', render: (row) => <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${row.is_active ? 'bg-brand-green/60 text-brand-green-action' : 'bg-gaci-background text-gaci-muted'}`}><span className={`h-1.5 w-1.5 rounded-full ${row.is_active ? 'bg-brand-green-action' : 'bg-brand-gray'}`} aria-hidden="true" />{row.is_active ? 'Activa' : 'Inactiva'}</span> },
              { header: '', render: (row) => <button type="button" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action" onClick={() => navigate(`/admin/tariffs/consolidator/${row.id}`)}>{canEdit ? 'Editar tarifa' : 'Ver tarifa'}<ArrowRight size={14} aria-hidden="true" /></button> },
            ]}
          />
        </section>
        <p className="flex items-center gap-2 px-1 text-xs leading-5 text-gaci-muted"><Globe2 size={14} aria-hidden="true" />Las tarifas se seleccionan automáticamente según país, modalidad y vigencia de la cotización.</p>
      </div>
    </PageWrapper>
  )
}
