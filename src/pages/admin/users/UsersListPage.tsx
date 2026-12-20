import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, RotateCcw, ShieldCheck, UserRound, UserRoundPlus } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Button } from '../../../components/ui/Button'
import { Select } from '../../../components/ui/Select'
import { usePagination } from '../../../hooks/usePagination'
import { usersService } from '../../../services/users.service'
import { rolesService } from '../../../services/roles.service'
import { formatDate } from '../../../utils/formatters'
import type { UserListItem } from '../../../types/user'

const STATUS_OPTIONS = [
  { value: '', label: 'Todos los estados' },
  { value: 'true', label: 'Activos' },
  { value: 'false', label: 'Inactivos' },
]

export function UsersListPage() {
  const navigate = useNavigate()
  const { page, limit, setPage } = usePagination()
  const [accessRoleId, setAccessRoleId] = useState('')
  const [isActive, setIsActive] = useState('')
  const { data: roles } = useQuery({ queryKey: ['roles'], queryFn: () => rolesService.list() })

  const roleOptions = [
    { value: '', label: 'Todos los roles' },
    ...(roles ?? []).map((role) => ({ value: role.id, label: role.name })),
  ]

  const { data, isLoading } = useQuery({
    queryKey: ['users', { page, limit, accessRoleId, isActive }],
    queryFn: () => usersService.list({ page, limit, access_role_id: accessRoleId || undefined, is_active: isActive || undefined }),
  })

  const hasFilters = Boolean(accessRoleId || isActive)
  const resetFilters = () => {
    setAccessRoleId('')
    setIsActive('')
    setPage(1)
  }
  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black">
        <UserRound size={24} strokeWidth={1.7} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">
        {hasFilters ? 'No hay usuarios con esos filtros' : 'Todavía no hay usuarios'}
      </h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">
        {hasFilters ? 'Prueba otra combinación o limpia los filtros.' : 'Crea usuarios para que el equipo pueda ingresar a GACI.'}
      </p>
      {hasFilters ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={resetFilters}>Limpiar filtros</Button>
      ) : (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/users/new')}>Crear primer usuario</Button>
      )}
    </div>
  )

  return (
    <PageWrapper
      title="Usuarios"
      actions={(
        <Button onClick={() => navigate('/admin/users/new')}>
          <UserRoundPlus size={17} className="mr-2" aria-hidden="true" />
          Nuevo usuario
        </Button>
      )}
    >
      <div className="flex flex-col gap-4">
        <section className="rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-4">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <ShieldCheck size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-brand-black">Directorio del equipo</p>
              <p className="mt-0.5 text-xs text-gaci-muted">{data?.meta.total ?? '—'} usuarios registrados</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_auto] sm:items-end">
            <Select label="Rol" options={roleOptions} value={accessRoleId} onChange={(event) => { setAccessRoleId(event.target.value); setPage(1) }} />
            <Select label="Estado" options={STATUS_OPTIONS} value={isActive} onChange={(event) => { setIsActive(event.target.value); setPage(1) }} />
            <Button type="button" variant="secondary" className="min-h-10" disabled={!hasFilters} onClick={resetFilters}>
              <RotateCcw size={15} className="mr-2" aria-hidden="true" />Limpiar filtros
            </Button>
          </div>
        </section>

        <section aria-label="Lista de usuarios" className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-3">
          <DataTable<UserListItem>
            isLoading={isLoading}
            rows={data?.data ?? []}
            getRowKey={(row) => row.id}
            page={data?.meta.page ?? page}
            totalPages={data?.meta.totalPages ?? 1}
            onPageChange={setPage}
            emptyMessage="No hay usuarios"
            emptyState={emptyState}
            columns={[
              {
                header: 'Usuario',
                render: (row) => (
                  <span className="block min-w-44">
                    <span className="block font-semibold text-brand-black">{row.full_name}</span>
                    <span className="mt-1 block text-xs text-gaci-muted">{row.email}</span>
                  </span>
                ),
              },
              {
                header: 'Rol',
                render: (row) => <span className="inline-flex items-center gap-1.5 rounded-lg bg-gaci-background px-2.5 py-1 text-xs font-semibold text-brand-black"><ShieldCheck size={14} className="text-gaci-muted" aria-hidden="true" />{row.access_role.name}</span>,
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
              { header: 'Creado', render: (row) => <span className="whitespace-nowrap text-sm text-gaci-muted">{formatDate(row.created_at)}</span> },
              {
                header: '',
                render: (row) => (
                  <button
                    type="button"
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action"
                    onClick={() => navigate(`/admin/users/${row.id}`)}
                  >
                    Ver usuario<ArrowRight size={14} aria-hidden="true" />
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
