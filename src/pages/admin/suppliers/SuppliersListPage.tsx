import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, Building2, Mail, MapPin, PackagePlus, Phone, Search } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { usePagination } from '../../../hooks/usePagination'
import { usePermissions } from '../../../hooks/usePermissions'
import { suppliersService } from '../../../services/master-data/suppliers.service'
import { Permission } from '../../../utils/permissions'
import type { Supplier } from '../../../types/master-data'

export function SuppliersListPage() {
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
    queryKey: ['suppliers', { page, limit, search: debouncedSearch }],
    queryFn: () => suppliersService.list({ page, limit, search: debouncedSearch || undefined }),
  })

  const canEdit = hasPermission(Permission.MASTER_DATA_EDIT)
  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black">
        <Building2 size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">
        {search.trim() ? 'No encontramos coincidencias' : 'Todavía no hay proveedores'}
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">
        {search.trim()
          ? 'Prueba con otro nombre o limpia la búsqueda para consultar el catálogo.'
          : 'Registra proveedores para asociarlos con los productos del catálogo.'}
      </p>
      {search.trim() ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={() => setSearch('')}>
          Limpiar búsqueda
        </Button>
      ) : canEdit ? (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/suppliers/new')}>
          Agregar primer proveedor
        </Button>
      ) : null}
    </div>
  )

  return (
    <PageWrapper
      title="Proveedores"
      actions={canEdit && (
        <Button onClick={() => navigate('/admin/suppliers/new')}>
          <PackagePlus size={17} className="mr-2" aria-hidden="true" />
          Nuevo proveedor
        </Button>
      )}
    >
      <div className="flex flex-col gap-4">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Building2 size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand-black">Directorio de proveedores</p>
              <p className="mt-0.5 text-xs text-gaci-muted">{data?.meta.total ?? '—'} proveedores registrados</p>
            </div>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gaci-muted" aria-hidden="true" />
            <Input
              type="search"
              aria-label="Buscar proveedores por nombre"
              placeholder="Buscar por nombre..."
              value={search}
              className="pl-10"
              onChange={(event) => { setSearch(event.target.value); setPage(1) }}
            />
          </div>
        </section>

        <section aria-label="Lista de proveedores" className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-3">
          <DataTable<Supplier>
            isLoading={isLoading}
            rows={data?.data ?? []}
            getRowKey={(row) => row.id}
            page={data?.meta.page ?? page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={setPage}
            emptyMessage="No hay proveedores"
            emptyState={emptyState}
            columns={[
              {
                header: 'Proveedor',
                render: (row) => (
                  <span className="block min-w-40">
                    <span className="block font-semibold text-brand-black">{row.name}</span>
                    {row.email && <span className="mt-1 block text-xs text-gaci-muted">{row.email}</span>}
                  </span>
                ),
              },
              {
                header: 'País',
                render: (row) => row.country ? (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-brand-black">
                    <MapPin size={14} className="text-gaci-muted" aria-hidden="true" />{row.country}
                  </span>
                ) : <span className="text-gaci-muted">—</span>,
              },
              {
                header: 'Contacto',
                render: (row) => row.phone ? (
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-brand-black">
                    <Phone size={14} className="text-gaci-muted" aria-hidden="true" />{row.phone}
                  </span>
                ) : row.email ? (
                  <span className="inline-flex items-center gap-1.5 text-sm text-brand-black"><Mail size={14} className="shrink-0 text-gaci-muted" aria-hidden="true" />{row.email}</span>
                ) : <span className="text-gaci-muted">—</span>,
              },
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
                    onClick={() => navigate(`/admin/suppliers/${row.id}`)}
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
