import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, Search, ShieldCheck, UserRoundPlus } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { DataTable } from '../../../components/shared/DataTable'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { rolesService } from '../../../services/roles.service'
import { Role } from '../../../utils/permissions'
import type { AccessRole } from '../../../types/role'

const BASE_ROLE_LABELS: Record<Role, string> = {
  [Role.ADMIN]: 'Administrador',
  [Role.COMERCIAL]: 'Comercial',
  [Role.OPERACIONES]: 'Operaciones',
}

export function RolesListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { data, isLoading } = useQuery({ queryKey: ['roles'], queryFn: () => rolesService.list() })

  const filteredRoles = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('es-HN')
    if (!term) return data ?? []
    return (data ?? []).filter((role) => `${role.name} ${role.code} ${role.description ?? ''}`.toLocaleLowerCase('es-HN').includes(term))
  }, [data, search])

  const emptyState = (
    <div className="flex min-h-64 flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-green/55 text-brand-black"><ShieldCheck size={24} aria-hidden="true" /></span>
      <h2 className="mt-4 text-base font-semibold text-brand-black">{search ? 'No encontramos roles' : 'No hay roles configurados'}</h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-gaci-muted">{search ? 'Prueba con otro nombre o código.' : 'Crea perfiles de acceso y define qué puede hacer cada equipo.'}</p>
      {search ? (
        <Button type="button" variant="secondary" className="mt-4" onClick={() => setSearch('')}>Limpiar búsqueda</Button>
      ) : (
        <Button type="button" className="mt-4" onClick={() => navigate('/admin/roles/new')}>Crear primer rol</Button>
      )}
    </div>
  )

  return (
    <PageWrapper title="Roles y permisos" actions={<Button onClick={() => navigate('/admin/roles/new')}><UserRoundPlus size={17} className="mr-2" aria-hidden="true" />Nuevo rol</Button>}>
      <div className="flex flex-col gap-4">
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><ShieldCheck size={17} aria-hidden="true" /></span>
            <div>
              <p className="text-sm font-semibold text-brand-black">Perfiles de acceso</p>
              <p className="mt-0.5 text-xs text-gaci-muted">{data?.length ?? '—'} roles configurados · {data?.reduce((sum, role) => sum + role.user_count, 0) ?? '—'} asignaciones</p>
            </div>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gaci-muted" aria-hidden="true" />
            <Input type="search" aria-label="Buscar roles" placeholder="Buscar por nombre..." value={search} className="pl-10" onChange={(event) => setSearch(event.target.value)} />
          </div>
        </section>

        <section aria-label="Lista de roles" className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-3">
          <DataTable<AccessRole>
            rows={filteredRoles}
            getRowKey={(role) => role.id}
            isLoading={isLoading}
            page={1}
            totalPages={1}
            onPageChange={() => undefined}
            emptyMessage="No hay roles"
            emptyState={emptyState}
            columns={[
              {
                header: 'Rol',
                render: (role) => (
                  <span className="block min-w-44">
                    <span className="flex flex-wrap items-center gap-2 font-semibold text-brand-black">{role.name}{role.is_system && <span className="rounded-full bg-gaci-background px-2 py-0.5 text-[10px] font-semibold text-gaci-muted">Predeterminado</span>}</span>
                    {role.description && <span className="mt-1 block max-w-sm truncate text-xs text-gaci-muted">{role.description}</span>}
                  </span>
                ),
              },
              { header: 'Perfil operativo', render: (role) => <span className="text-sm text-brand-black">{BASE_ROLE_LABELS[role.base_role]}</span> },
              { header: 'Permisos', render: (role) => <span className="rounded-lg bg-brand-green/35 px-2.5 py-1 text-xs font-semibold text-brand-black">{role.permissions.length} asignados</span> },
              { header: 'Usuarios', render: (role) => <span className="text-sm tabular-nums text-brand-black">{role.user_count}</span> },
              {
                header: 'Estado',
                render: (role) => <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${role.is_active ? 'bg-brand-green/60 text-brand-green-action' : 'bg-gaci-background text-gaci-muted'}`}><span className={`h-1.5 w-1.5 rounded-full ${role.is_active ? 'bg-brand-green-action' : 'bg-brand-gray'}`} aria-hidden="true" />{role.is_active ? 'Activo' : 'Inactivo'}</span>,
              },
              {
                header: '',
                render: (role) => <button type="button" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action" onClick={() => navigate(`/admin/roles/${role.id}`)}>Configurar<ArrowRight size={14} aria-hidden="true" /></button>,
              },
            ]}
          />
        </section>
      </div>
    </PageWrapper>
  )
}
