import { useMemo, useState } from 'react'
import { CircleDollarSign, Coins, Search } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Input } from '../../../components/ui/Input'
import { currenciesService } from '../../../services/master-data/currencies.service'
import type { Currency } from '../../../types/master-data'

export function CurrenciesListPage() {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['currencies'], queryFn: () => currenciesService.list() })

  const filteredCurrencies = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('es-HN')
    if (!normalizedSearch) return data ?? []
    return (data ?? []).filter((currency) =>
      [currency.code, currency.name, currency.symbol].some((value) => value.toLocaleLowerCase('es-HN').includes(normalizedSearch)),
    )
  }, [data, search])

  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black">
        <Coins size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">
        {search.trim() ? 'No encontramos coincidencias' : 'No hay monedas disponibles'}
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">
        {search.trim() ? 'Prueba con otro código, nombre o símbolo.' : 'Las monedas disponibles aparecerán aquí cuando estén configuradas.'}
      </p>
    </div>
  )

  return (
    <PageWrapper title="Monedas">
      <div className="flex flex-col gap-4">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Coins size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand-black">Catálogo de monedas</p>
              <p className="mt-0.5 text-xs text-gaci-muted">
                {isLoading ? 'Cargando catálogo...' : `${filteredCurrencies.length} de ${data?.length ?? 0} monedas disponibles`}
              </p>
            </div>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gaci-muted" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Buscar monedas por código, nombre o símbolo"
              placeholder="Buscar moneda..."
              value={search}
              className="pl-10"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </section>

        <section aria-label="Lista de monedas" className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-3">
          <DataTable<Currency>
            rows={filteredCurrencies}
            getRowKey={(row) => row.id}
            isLoading={isLoading}
            page={1}
            totalPages={1}
            onPageChange={() => undefined}
            emptyMessage="No hay monedas"
            emptyState={emptyState}
            columns={[
              {
                header: 'Nombre',
                render: (row) => (
                  <span className="inline-flex items-center gap-2 font-semibold text-brand-black"><CircleDollarSign size={16} className="text-brand-green-action" aria-hidden="true" />{row.name}</span>
                ),
              },
              {
                header: 'Código',
                render: (row) => <span className="rounded-lg bg-gaci-background px-2.5 py-1 font-mono text-xs font-semibold tracking-wide text-brand-black">{row.code}</span>,
              },
              {
                header: 'Símbolo',
                render: (row) => (
                  <span className="inline-flex h-8 min-w-10 items-center justify-center rounded-lg border border-gaci-border text-sm font-semibold text-brand-black">
                    {row.symbol}
                  </span>
                ),
              },
            ]}
          />
        </section>
      </div>
    </PageWrapper>
  )
}
