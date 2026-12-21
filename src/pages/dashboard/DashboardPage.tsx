import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CircleDollarSign, FilePlus2, FileText, TrendingUp, Trophy } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { PageWrapper } from '../../components/layout/PageWrapper'
import { StatCard } from '../../components/dashboard/StatCard'
import { StatusBreakdown } from '../../components/dashboard/StatusBreakdown'
import { Badge } from '../../components/ui/Badge'
import { EmptyState } from '../../components/shared/EmptyState'
import { usePermissions } from '../../hooks/usePermissions'
import { quotationsService } from '../../services/quotations.service'
import { Permission } from '../../utils/permissions'
import { QuotationStatus } from '../../utils/constants'
import { formatCurrency, formatDate } from '../../utils/formatters'

const CLOSED_STATUSES = new Set<string>([
  QuotationStatus.CANCELADA,
  QuotationStatus.ARCHIVADA,
  QuotationStatus.RECHAZADA,
  QuotationStatus.CERRADA,
])

const WON_STATUSES = new Set<string>([QuotationStatus.GANADA, QuotationStatus.EN_PROCESO, QuotationStatus.CERRADA])

export function DashboardPage() {
  const navigate = useNavigate()
  const { hasPermission } = usePermissions()
  const canViewQuotations = hasPermission(Permission.QUOTATION_VIEW)
  const canCreateQuotation = hasPermission(Permission.QUOTATION_CREATE)
    || hasPermission(Permission.QUOTATION_CREATE_DRAFT)

  const { data, isLoading } = useQuery({
    queryKey: ['quotations', 'dashboard'],
    queryFn: () => quotationsService.list({ limit: 100 }),
    enabled: canViewQuotations,
  })

  if (!canViewQuotations) {
    return (
      <PageWrapper title="Resumen">
        <EmptyState message="No tienes permiso para ver cotizaciones" />
      </PageWrapper>
    )
  }

  if (isLoading || !data) {
    return (
      <PageWrapper title="Resumen">
        <div className="flex flex-col gap-5" aria-label="Cargando resumen">
          <div className="h-40 animate-pulse rounded-3xl bg-brand-green/35" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <div key={index} className="h-32 animate-pulse rounded-2xl bg-gaci-background" />)}
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <div className="h-72 animate-pulse rounded-2xl bg-gaci-background" />
            <div className="h-72 animate-pulse rounded-2xl bg-gaci-background" />
          </div>
        </div>
      </PageWrapper>
    )
  }

  const quotations = data.data
  const counts: Record<string, number> = {}
  let activeCount = 0
  let pipelineValue = 0
  let wonValue = 0

  for (const quotation of quotations) {
    counts[quotation.status] = (counts[quotation.status] ?? 0) + 1
    if (!CLOSED_STATUSES.has(quotation.status)) {
      activeCount += 1
      pipelineValue += Number(quotation.total_cost)
    }
    if (WON_STATUSES.has(quotation.status)) {
      wonValue += Number(quotation.total_cost)
    }
  }

  const recent = quotations.slice(0, 5)
  const isPartialSample = data.meta.total > quotations.length
  const today = new Intl.DateTimeFormat('es-HN', { dateStyle: 'full' }).format(new Date())

  return (
    <PageWrapper title="Resumen">
      <div className="flex flex-col gap-5 sm:gap-6">
        <section className="relative isolate overflow-hidden rounded-3xl bg-brand-green px-5 py-6 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-12 -top-24 -z-10 h-64 w-64 rounded-full bg-white/35 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-28 right-1/3 -z-10 h-48 w-48 rounded-full bg-white/30 blur-3xl" aria-hidden="true" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-black/10 bg-white/55 px-3 py-1 text-[11px] font-medium text-brand-black/75">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-green-action" aria-hidden="true" />
                {today}
              </span>
              <h2 className="mt-4 text-xl font-semibold tracking-tight text-brand-black sm:text-2xl">Actividad de cotizaciones</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-brand-black/70">
                Consulta el estado de las oportunidades y da seguimiento a las cotizaciones recientes.
              </p>
              {isPartialSample && (
                <p className="mt-3 text-xs leading-5 text-brand-black/65">
                  Los estados y montos del resumen se calculan con las {quotations.length} cotizaciones más recientes; hay {data.meta.total} en total.
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {canCreateQuotation && (
                <button
                  type="button"
                  onClick={() => navigate('/quotations/new')}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-black px-4 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-brand-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <FilePlus2 size={17} aria-hidden="true" />
                  Nueva cotización
                </button>
              )}
              <Link
                to="/quotations"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-brand-black/15 bg-white/65 px-4 text-sm font-semibold text-brand-black transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-black"
              >
                Ver cotizaciones
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section aria-label="Indicadores de cotizaciones" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total de cotizaciones" value={String(data.meta.total)} icon={FileText} accent="gray" />
          <StatCard label="Activas" value={String(activeCount)} hint={isPartialSample ? 'En las más recientes' : 'En seguimiento'} icon={TrendingUp} accent="green" />
          <StatCard label="Valor en pipeline" value={formatCurrency(pipelineValue)} hint={isPartialSample ? 'Suma de la muestra reciente' : 'Cotizaciones en seguimiento'} icon={CircleDollarSign} accent="dark" />
          <StatCard label="Valor ganado" value={formatCurrency(wonValue)} hint={isPartialSample ? 'Suma de la muestra reciente' : 'Ganadas y en proceso'} icon={Trophy} accent="green" />
        </section>

        <section className="grid items-start gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-5">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-brand-black">Cotizaciones por estado</h3>
                <p className="mt-1 text-xs text-gaci-muted">Distribución de la actividad reciente</p>
              </div>
              <span className="rounded-full bg-brand-green/45 px-2.5 py-1 text-[11px] font-semibold text-brand-black">
                {quotations.length} registros
              </span>
            </div>
            <StatusBreakdown counts={counts} />
          </div>

          <div className="overflow-hidden rounded-2xl border border-gaci-border bg-white shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)]">
            <div className="flex items-center justify-between gap-3 border-b border-gaci-border px-4 py-4 sm:px-5">
              <div>
                <h3 className="text-sm font-semibold text-brand-black">Cotizaciones recientes</h3>
                <p className="mt-1 text-xs text-gaci-muted">Últimas oportunidades registradas</p>
              </div>
              <Link to="/quotations" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-green-action transition-colors hover:text-brand-black">
                Ver todas <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            {recent.length === 0 ? (
              <EmptyState message="Todavía no hay cotizaciones para mostrar" />
            ) : (
              <ul className="divide-y divide-gaci-border/70 px-3 sm:px-4">
                {recent.map((quotation) => (
                  <li key={quotation.id}>
                    <button
                      type="button"
                      className="group flex w-full items-center gap-3 rounded-xl px-2 py-3.5 text-left transition-colors hover:bg-gaci-background/70 focus-visible:outline-2 focus-visible:outline-brand-green-action"
                      onClick={() => navigate(`/quotations/${quotation.id}`)}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/35 text-brand-black transition-colors group-hover:bg-brand-green/70">
                        <FileText size={18} strokeWidth={1.8} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="truncate text-sm font-semibold text-brand-black">{quotation.reference_number}</span>
                          <Badge status={quotation.status} />
                        </span>
                        <span className="mt-1 block text-xs text-gaci-muted">Creada {formatDate(quotation.created_at)}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-sm font-semibold text-brand-black">{formatCurrency(Number(quotation.total_cost))}</span>
                        <ArrowRight size={15} className="ml-auto mt-1 text-gaci-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-black" aria-hidden="true" />
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </PageWrapper>
  )
}
