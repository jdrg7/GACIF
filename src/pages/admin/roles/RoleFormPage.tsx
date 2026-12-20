import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { CheckSquare, ChevronDown, ShieldCheck, Trash2, UsersRound } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Spinner } from '../../../components/ui/Spinner'
import { rolesService } from '../../../services/roles.service'
import { Permission, Role } from '../../../utils/permissions'
import { PERMISSION_GROUPS, PERMISSION_LABELS } from '../../../utils/permission-catalog'
import { accessRoleSchema, type AccessRoleFormValues } from './role.schema'

const BASE_ROLE_OPTIONS = [
  { value: Role.ADMIN, label: 'Administrador' },
  { value: Role.COMERCIAL, label: 'Comercial' },
  { value: Role.OPERACIONES, label: 'Operaciones' },
]

function extractErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message as string
  return fallback
}

export function RoleFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState<string | null>(null)
  const [isDeleteOpen, setDeleteOpen] = useState(false)

  const { data: role, isLoading } = useQuery({
    queryKey: ['roles', id],
    queryFn: () => rolesService.getById(id!),
    enabled: isEdit,
  })

  const { register, control, handleSubmit, watch, setValue, formState: { errors } } = useForm<AccessRoleFormValues>({
    resolver: zodResolver(accessRoleSchema),
    defaultValues: { name: '', description: '', base_role: Role.OPERACIONES, permissions: [], is_active: true },
    values: role ? {
      name: role.name,
      description: role.description ?? '',
      base_role: role.base_role,
      permissions: role.permissions,
      is_active: role.is_active,
    } : undefined,
  })
  const selectedPermissions = watch('permissions') ?? []

  const saveMutation = useMutation({
    mutationFn: (values: AccessRoleFormValues) => isEdit
      ? rolesService.update(id!, values)
      : rolesService.create({ name: values.name, description: values.description, base_role: values.base_role, permissions: values.permissions }),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['users'] })
      navigate(`/admin/roles/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar el rol')),
  })

  const deleteMutation = useMutation({
    mutationFn: () => rolesService.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      navigate('/admin/roles')
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo eliminar el rol')),
  })

  if (isEdit && isLoading) return <div className="flex justify-center py-12"><Spinner /></div>

  function togglePermission(permission: Permission, checked: boolean) {
    const next = checked
      ? [...new Set([...selectedPermissions, permission])]
      : selectedPermissions.filter((item) => item !== permission)
    setValue('permissions', next, { shouldDirty: true, shouldValidate: true })
  }

  return (
    <AdminFormShell
      title={isEdit ? role?.name ?? 'Rol' : 'Nuevo rol'}
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/roles')}
      formClassName="max-w-5xl"
      submitLabel={isEdit ? 'Guardar cambios' : 'Crear rol'}
      extraActions={isEdit && role && !role.is_system && (
        <Button type="button" variant="danger" disabled={role.user_count > 0} onClick={() => setDeleteOpen(true)}>
          <Trash2 size={15} className="mr-2" aria-hidden="true" />Eliminar rol
        </Button>
      )}
    >
      <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><ShieldCheck size={19} aria-hidden="true" /></span>
          <div><h2 className="text-sm font-semibold text-brand-black">Identificación del rol</h2><p className="mt-1 text-xs leading-5 text-gaci-muted">Nombra el perfil y define su comportamiento base dentro del flujo de GACI.</p></div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Nombre del rol" error={errors.name?.message} {...register('name')} />
          <Controller
            control={control}
            name="base_role"
            render={({ field }) => <Select label="Perfil operativo base" options={BASE_ROLE_OPTIONS} value={field.value} name={field.name} onChange={(event) => field.onChange(event.target.value as Role)} onBlur={field.onBlur} ref={field.ref} disabled={Boolean(role?.is_system)} error={errors.base_role?.message} />}
          />
          <div className="sm:col-span-2">
            <Input label="Descripción (opcional)" error={errors.description?.message} {...register('description')} />
          </div>
        </div>
        <p className="mt-4 rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">
          El perfil base conserva reglas de negocio del sistema; los permisos de abajo determinan qué módulos puede usar este rol.
        </p>
        {role?.is_system && <p className="mt-3 text-xs text-gaci-muted">Este es un rol predeterminado: su perfil base y su eliminación están protegidos.</p>}
        {isEdit && role && !role.is_system && (
          <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gaci-border px-3.5 py-3">
            <span><span className="block text-xs font-semibold text-brand-black">Rol activo</span><span className="mt-0.5 block text-[11px] text-gaci-muted">Los roles inactivos no se pueden asignar a nuevos usuarios.</span></span>
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
          </label>
        )}
      </section>

      <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><CheckSquare size={19} aria-hidden="true" /></span>
            <div><h2 className="text-sm font-semibold text-brand-black">Permisos del rol</h2><p className="mt-1 text-xs leading-5 text-gaci-muted">Selecciona los permisos que tendrán todos los usuarios asignados a este perfil.</p></div>
          </div>
          <span className="rounded-full bg-brand-green/45 px-3 py-1.5 text-xs font-semibold text-brand-black">{selectedPermissions.length} seleccionados</span>
        </div>
        <div className="flex flex-col gap-3">
          {PERMISSION_GROUPS.map((group) => {
            const groupSelected = group.permissions.every((permission) => selectedPermissions.includes(permission))
            return (
              <details key={group.title} className="group/permissions rounded-xl border border-gaci-border bg-white" open>
                <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-3.5 py-3 marker:hidden hover:bg-gaci-background/60 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-center gap-2.5"><ChevronDown size={16} className="text-gaci-muted transition-transform group-open/permissions:rotate-180" aria-hidden="true" /><span className="text-xs font-semibold text-brand-black">{group.title}</span><span className="text-[10px] text-gaci-muted">{group.permissions.filter((p) => selectedPermissions.includes(p)).length}/{group.permissions.length}</span></span>
                </summary>
                <div className="border-t border-gaci-border p-3">
                  <div className="mb-2 flex justify-end">
                    <button type="button" className="min-h-8 rounded-lg px-2 text-[11px] font-semibold text-brand-green-action hover:bg-brand-green/35" onClick={() => group.permissions.forEach((permission) => togglePermission(permission, !groupSelected))}>
                      {groupSelected ? 'Quitar grupo' : 'Seleccionar grupo'}
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                  {group.permissions.map((permission) => (
                    <label key={permission} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors ${selectedPermissions.includes(permission) ? 'border-brand-green-action/40 bg-brand-green/20' : 'border-gaci-border hover:bg-gaci-background/50'}`}>
                      <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand-green-action" checked={selectedPermissions.includes(permission)} onChange={(event) => togglePermission(permission, event.target.checked)} />
                      <span className="text-xs font-medium leading-5 text-brand-black">{PERMISSION_LABELS[permission]}</span>
                    </label>
                  ))}
                  </div>
                </div>
              </details>
            )
          })}
        </div>
      </section>

      {isEdit && role && (
        <section className="flex items-center gap-3 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-6">
          <UsersRound size={18} className="text-gaci-muted" aria-hidden="true" />
          <p className="flex-1 text-xs leading-5 text-gaci-muted">Este rol está asignado a <strong className="text-brand-black">{role.user_count}</strong> usuario{role.user_count === 1 ? '' : 's'}.</p>
          {!role.is_system && role.user_count > 0 && <span className="text-[11px] text-gaci-muted">Reasigna sus usuarios antes de eliminarlo.</span>}
        </section>
      )}

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Eliminar rol"
        message="¿Confirmas eliminar este rol? Esta acción no se puede deshacer."
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => { setDeleteOpen(false); deleteMutation.mutate() }}
      />
    </AdminFormShell>
  )
}
