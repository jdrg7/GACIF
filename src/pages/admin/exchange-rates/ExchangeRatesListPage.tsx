import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowLeftRight, ArrowRight, CalendarDays, CircleDollarSign, Plus, RotateCcw } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { usePagination } from '../../../hooks/usePagination'
import { usePermissions } from '../../../hooks/usePermissions'
import { exchangeRatesService } from '../../../services/master-data/exchange-rates.service'
import { currenciesService } from '../../../services/master-data/currencies.service'
import { Permission } from '../../../utils/permissions'
import { formatDate, formatDateOnly } from '../../../utils/formatters'
import type { ExchangeRate } from '../../../types/master-data'

export function ExchangeRatesListPage() {
  const navigate = useNavigate()
  const { hasPermission } = usePermissions()
  const { page, limit, setPage } = usePagination()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const { data: currencies } = useQuery({ queryKey: ['currencies'], queryFn: () => currenciesService.list() })
  const currencyOptions = [
    { value: '', label: 'Cualquier moneda' },
    ...(currencies ?? []).map((currency) => ({ value: currency.code, label: `${currency.code} — ${currency.name}` })),
  ]
  const { data, isLoading } = useQuery({
    queryKey: ['exchange-rates', { page, limit, from, to, dateFrom, dateTo }],
    queryFn: () => exchangeRatesService.list({
      page,
      limit,
      from: from || undefined,
      to: to || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    }),
  })
  const codeById = new Map((currencies ?? []).map((currency) => [currency.id, currency.code]))
  const canCreate = hasPermission(Permission.EXCHANGE_RATE_EDIT)
  const hasFilters = Boolean(from || to || dateFrom || dateTo)
  const resetFilters = () => {
    setFrom('')
    setTo('')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black">
        <CircleDollarSign size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">
        {hasFilters ? 'No encontramos tipos de cambio' : 'Todavía no hay tipos de cambio'}
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">
        {hasFilters
          ? 'Prueba ajustando los filtros para consultar otras tasas.'
          : 'Registra una tasa para mantener actualizadas las conversiones de moneda.'}
      </p>
      {hasFilters ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={resetFilters}>
          Limpiar filtros
        </Button>
      ) : canCreate ? (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/exchange-rates/new')}>
          Registrar primer tipo de cambio
        </Button>
      ) : null}
    </div>
  )

  return (
    <PageWrapper
      title="Tipos de cambio"
      actions={canCreate && (
        <Button onClick={() => navigate('/admin/exchange-rates/new')}>
          <Plus size={17} className="mr-2" aria-hidden="true" />
          Nuevo tipo de cambio
        </Button>
      )}
    >
      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <ArrowLeftRight size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-brand-black">Historial de tasas</p>
              <p className="mt-0.5 text-xs text-gaci-muted">{data?.meta.total ?? '—'} registros · ordenados por fecha más reciente</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto] xl:items-end">
            <Select label="De moneda" options={currencyOptions} value={from} onChange={(event) => { setFrom(event.target.value); setPage(1) }} />
            <Select label="A moneda" options={currencyOptions} value={to} onChange={(event) => { setTo(event.target.value); setPage(1) }} />
            <Input label="Desde" type="date" value={dateFrom} onChange={(event) => { setDateFrom(event.target.value); setPage(1) }} />
            <Input label="Hasta" type="date" value={dateTo} onChange={(event) => { setDateTo(event.target.value); setPage(1) }} />
            <Button type="button" variant="secondary" className="min-h-10" disabled={!hasFilters} onClick={resetFilters}>
              <RotateCcw size={15} className="mr-2" aria-hidden="true" />Limpiar
            </Button>
          </div>
        </section>

        <section aria-label="Historial de tipos de cambio" className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-3">
          <DataTable<ExchangeRate>
            rows={data?.data ?? []}
            getRowKey={(row) => row.id}
            isLoading={isLoading}
            page={data?.meta.page ?? page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={setPage}
            emptyMessage="No hay tipos de cambio registrados"
            emptyState={emptyState}
            columns={[
              {
                header: 'Conversión',
                render: (row) => (
                  <span className="inline-flex items-center gap-2 whitespace-nowrap font-semibold text-brand-black">
                    <span className="rounded-lg bg-gaci-background px-2.5 py-1 font-mono text-xs">{codeById.get(row.from_currency_id) ?? '—'}</span>
                    <ArrowRight size={14} className="text-gaci-muted" aria-hidden="true" />
                    <span className="rounded-lg bg-brand-green/45 px-2.5 py-1 font-mono text-xs">{codeById.get(row.to_currency_id) ?? '—'}</span>
                  </span>
                ),
              },
              {
                header: 'Tasa',
                render: (row) => <span className="font-mono text-sm font-semibold tabular-nums text-brand-black">{new Intl.NumberFormat('es-HN', { maximumFractionDigits: 6 }).format(Number(row.rate))}</span>,
              },
              {
                header: 'Fecha efectiva',
                render: (row) => <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-brand-black"><CalendarDays size={14} className="text-gaci-muted" aria-hidden="true" />{formatDateOnly(row.date)}</span>,
              },
              {
                header: 'Procedencia y responsable',
                render: (row) => {
                  const label = row.source === 'BCH'
                    ? 'Banco Central (BCH)'
                    : row.source === 'EXTERNAL'
                      ? 'Fuente externa'
                      : 'Ingreso manual'
                  return (
                    <div className="min-w-40">
                      <span className="inline-flex whitespace-nowrap rounded-full bg-brand-green/35 px-2.5 py-1 text-xs font-semibold text-brand-black">{label}</span>
                      <p className="mt-1 text-xs text-gaci-muted">Registró: {row.created_by_name ?? '—'}</p>
                      {row.updated_by_name && (
                        <p className="mt-0.5 text-xs text-gaci-muted">
                          Actualizó: {row.updated_by_name} · {formatDate(row.updated_at)}
                        </p>
                      )}
                    </div>
                  )
                },
              },
            ]}
          />
        </section>
      </div>
    </PageWrapper>
  )
}
