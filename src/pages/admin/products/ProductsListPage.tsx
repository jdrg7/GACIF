import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, Package, PackagePlus, Search } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Input } from '../../../components/ui/Input'
import { Button } from '../../../components/ui/Button'
import { usePagination } from '../../../hooks/usePagination'
import { usePermissions } from '../../../hooks/usePermissions'
import { productsService } from '../../../services/master-data/products.service'
import { Permission } from '../../../utils/permissions'
import type { Product } from '../../../types/master-data'

export function ProductsListPage() {
  const navigate = useNavigate()
  const { hasPermission } = usePermissions()
  const { page, limit, setPage } = usePagination()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 250)
    return () => window.clearTimeout(timeout)
  }, [search])

  const { data, isLoading } = useQuery({
    queryKey: ['products', { page, limit, search: debouncedSearch }],
    queryFn: () => productsService.list({ page, limit, search: debouncedSearch || undefined }),
  })

  const canEdit = hasPermission(Permission.MASTER_DATA_EDIT)
  const formatMeasure = (value: string) => new Intl.NumberFormat('es-HN', { maximumFractionDigits: 3 }).format(Number(value))

  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black">
        <Package size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">
        {search.trim() ? 'No encontramos coincidencias' : 'Todavía no hay productos'}
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">
        {search.trim()
          ? 'Prueba con otro nombre o limpia la búsqueda para ver el catálogo.'
          : 'Agrega el primer producto al catálogo para tenerlo disponible al preparar cotizaciones.'}
      </p>
      {search.trim() ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={() => setSearch('')}>
          Limpiar búsqueda
        </Button>
      ) : canEdit ? (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/products/new')}>
          Agregar primer producto
        </Button>
      ) : null}
    </div>
  )

  return (
    <PageWrapper
      title="Productos"
      actions={canEdit && (
        <Button onClick={() => navigate('/admin/products/new')}>
          <PackagePlus size={17} className="mr-2" aria-hidden="true" />
          Nuevo producto
        </Button>
      )}
    >
      <div className="flex flex-col gap-4">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Package size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand-black">Catálogo de productos</p>
              <p className="mt-0.5 text-xs text-gaci-muted">{data?.meta.total ?? '—'} productos registrados</p>
            </div>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gaci-muted" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Buscar productos por nombre"
              placeholder="Buscar por nombre..."
              value={search}
              className="pl-10"
              onChange={(event) => { setSearch(event.target.value); setPage(1) }}
            />
          </div>
        </section>

        <section aria-label="Lista de productos" className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-3">
          <DataTable<Product>
            isLoading={isLoading}
            rows={data?.data ?? []}
            getRowKey={(row) => row.id}
            page={data?.meta.page ?? page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={setPage}
            emptyMessage="No hay productos"
            emptyState={emptyState}
            columns={[
              {
                header: 'Producto',
                render: (row) => (
                  <span className="block min-w-40">
                    <span className="block font-semibold text-brand-black">{row.name}</span>
                    {row.description && <span className="mt-1 block max-w-xs truncate text-xs text-gaci-muted">{row.description}</span>}
                  </span>
                ),
              },
              { header: 'SKU', render: (row) => row.sku ? <span className="rounded-lg bg-gaci-background px-2.5 py-1 font-mono text-xs text-brand-black">{row.sku}</span> : <span className="text-gaci-muted">—</span> },
              { header: 'Peso de referencia', render: (row) => <span className="whitespace-nowrap">{formatMeasure(row.weight_kg)} <span className="text-xs text-gaci-muted">kg</span></span> },
              { header: 'Volumen de referencia', render: (row) => <span className="whitespace-nowrap">{formatMeasure(row.volume_cft)} <span className="text-xs text-gaci-muted">CFT</span></span> },
              {
                header: 'Estado',
                render: (row) => (
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${row.is_active ? 'bg-brand-green/60 text-brand-green-action' : 'bg-gaci-background text-gaci-muted'}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${row.is_active ? 'bg-brand-green-action' : 'bg-brand-gray'}`} aria-hidden="true" />
                    {row.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                ),
              },
              {
                header: '',
                render: (row) => (
                  <button
                    type="button"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action"
                    onClick={() => navigate(`/admin/products/${row.id}`)}
                  >
                    {canEdit ? 'Editar ficha' : 'Ver ficha'}
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                ),
              },
            ]}
          />
        </section>
      </div>
    </PageWrapper>
  )
}
