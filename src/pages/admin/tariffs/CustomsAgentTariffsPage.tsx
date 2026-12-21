import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, BriefcaseBusiness, CalendarDays, FileSliders, Globe2, Plus } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { usePagination } from '../../../hooks/usePagination'
import { usePermissions } from '../../../hooks/usePermissions'
import { customsAgentTariffsService } from '../../../services/tariffs/customs-agent-tariffs.service'
import { customsAgentsService } from '../../../services/master-data/customs-agents.service'
import { countriesService } from '../../../services/master-data/countries.service'
import { Permission } from '../../../utils/permissions'
import { formatDateOnly } from '../../../utils/formatters'
import type { CustomsAgentTariff } from '../../../types/tariff'

const SURFACE = 'rounded-2xl border border-gaci-border bg-white shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)]'

export function CustomsAgentTariffsPage() {
  const navigate = useNavigate()
  const { hasPermission } = usePermissions()
  const { page, limit, setPage } = usePagination()
  const [customsAgentId, setCustomsAgentId] = useState('')
  const [countryId, setCountryId] = useState('')

  const { data: agents } = useQuery({ queryKey: ['customs-agents', { limit: 100 }], queryFn: () => customsAgentsService.list({ limit: 100 }) })
  const { data: countries } = useQuery({ queryKey: ['countries', { limit: 100 }], queryFn: () => countriesService.list({ limit: 100 }) })
  const agentNameById = new Map((agents?.data ?? []).map((agent) => [agent.id, agent.name]))
  const countryNameById = new Map((countries?.data ?? []).map((country) => [country.id, country.name]))
  const { data, isLoading } = useQuery({
    queryKey: ['customs-agent-tariffs', { page, limit, customsAgentId, countryId }],
    queryFn: () => customsAgentTariffsService.list({ page, limit, customs_agent_id: customsAgentId || undefined, country_id: countryId || undefined }),
  })

  const canEdit = hasPermission(Permission.TARIFF_EDIT)
  const hasFilters = Boolean(customsAgentId || countryId)
  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black"><FileSliders size={24} strokeWidth={1.7} aria-hidden="true" /></span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">{hasFilters ? 'No encontramos tarifas con esos filtros' : 'Todavía no hay tarifas de agente aduanero'}</h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">{hasFilters ? 'Prueba con otro agente o país para revisar las tarifas disponibles.' : 'Registra una tarifa para configurar los costos del agente y sus componentes.'}</p>
      {hasFilters ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={() => { setCustomsAgentId(''); setCountryId(''); setPage(1) }}>Limpiar filtros</Button>
      ) : canEdit ? (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/tariffs/customs-agent/new')}><Plus size={16} className="mr-2" aria-hidden="true" />Crear primera tarifa</Button>
      ) : null}
    </div>
  )

  return (
    <PageWrapper title="Tarifas de agente aduanero" actions={canEdit && <Button onClick={() => navigate('/admin/tariffs/customs-agent/new')}><Plus size={17} className="mr-2" aria-hidden="true" />Nueva tarifa</Button>}>
      <div className="flex flex-col gap-4">
        <section className={`${SURFACE} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5`}>
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><BriefcaseBusiness size={19} strokeWidth={1.8} aria-hidden="true" /></span>
            <div className="min-w-0"><h2 className="text-sm font-semibold text-brand-black">Catálogo de tarifas</h2><p className="mt-0.5 text-xs text-gaci-muted">{data?.meta.total ?? '—'} tarifas registradas</p></div>
          </div>
          <div className="grid w-full gap-3 sm:max-w-2xl sm:grid-cols-2">
            <Select label="Agente aduanero" options={[{ value: '', label: 'Todos los agentes' }, ...(agents?.data ?? []).map((agent) => ({ value: agent.id, label: agent.name }))]} value={customsAgentId} onChange={(event) => { setCustomsAgentId(event.target.value); setPage(1) }} />
            <Select label="País" options={[{ value: '', label: 'Todos los países' }, ...(countries?.data ?? []).map((country) => ({ value: country.id, label: country.name }))]} value={countryId} onChange={(event) => { setCountryId(event.target.value); setPage(1) }} />
          </div>
        </section>

        <section aria-label="Lista de tarifas de agente aduanero" className={`${SURFACE} overflow-hidden p-2 sm:p-3`}>
          <DataTable<CustomsAgentTariff>
            isLoading={isLoading}
            rows={data?.data ?? []}
            getRowKey={(row) => row.id}
            page={data?.meta.page ?? page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={setPage}
            emptyMessage="No hay tarifas de agente aduanero"
            emptyState={emptyState}
            columns={[
              { header: 'Tarifa', render: (row) => <div className="min-w-44"><p className="font-semibold text-brand-black">{row.name}</p><p className="mt-1 text-xs text-gaci-muted">{agentNameById.get(row.customs_agent_id) ?? 'Agente aduanero'} · {countryNameById.get(row.country_id) ?? 'País'}</p></div> },
              { header: 'Vigencia', render: (row) => <span className="inline-flex items-start gap-2 text-xs leading-5 text-brand-black"><CalendarDays size={15} className="mt-0.5 shrink-0 text-gaci-muted" aria-hidden="true" /><span>{formatDateOnly(row.valid_from)}<span className="block text-gaci-muted">Hasta {row.valid_until ? formatDateOnly(row.valid_until) : 'indefinida'}</span></span></span> },
              { header: 'Estado', render: (row) => <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${row.is_active ? 'bg-brand-green/60 text-brand-green-action' : 'bg-gaci-background text-gaci-muted'}`}><span className={`h-1.5 w-1.5 rounded-full ${row.is_active ? 'bg-brand-green-action' : 'bg-brand-gray'}`} aria-hidden="true" />{row.is_active ? 'Activa' : 'Inactiva'}</span> },
              { header: '', render: (row) => <button type="button" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action" onClick={() => navigate(`/admin/tariffs/customs-agent/${row.id}`)}>{canEdit ? 'Editar tarifa' : 'Ver tarifa'}<ArrowRight size={14} aria-hidden="true" /></button> },
            ]}
          />
        </section>
        <p className="flex items-center gap-2 px-1 text-xs leading-5 text-gaci-muted"><Globe2 size={14} aria-hidden="true" />La tarifa vigente se selecciona por agente aduanero, país y fecha de la cotización.</p>
      </div>
    </PageWrapper>
  )
}
