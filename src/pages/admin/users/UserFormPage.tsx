import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { ChevronDown, ContactRound, KeyRound, ShieldCheck, UserRound } from 'lucide-react'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Spinner } from '../../../components/ui/Spinner'
import { ResetPasswordModal } from '../../../components/user/ResetPasswordModal'
import { PermissionsPanel } from '../../../components/user/PermissionsPanel'
import { usePermissions } from '../../../hooks/usePermissions'
import { usersService } from '../../../services/users.service'
import { Permission } from '../../../utils/permissions'
import { rolesService } from '../../../services/roles.service'
import { createUserSchema, editUserSchema, type CreateUserFormValues, type EditUserFormValues } from './user.schema'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

function SectionHeading({ icon: Icon, title, description }: { icon: typeof UserRound; title: string; description: string }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
        <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-brand-black">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-gaci-muted">{description}</p>
      </div>
    </div>
  )
}

export function UserFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const [serverError, setServerError] = useState<string | null>(null)
  const [isResetModalOpen, setResetModalOpen] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)
  const [permissionError, setPermissionError] = useState<string | null>(null)

  const { data: user, isLoading } = useQuery({
    queryKey: ['users', id],
    queryFn: () => usersService.getById(id!),
    enabled: isEdit,
  })
  const { data: roles } = useQuery({ queryKey: ['roles'], queryFn: () => rolesService.list() })
  const roleOptions = (roles ?? [])
    .filter((role) => role.is_active || role.id === user?.access_role.id)
    .map((role) => ({ value: role.id, label: role.name }))

  const createForm = useForm<CreateUserFormValues>({ resolver: zodResolver(createUserSchema) })
  const editForm = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
    values: user ? { email: user.email, full_name: user.full_name, access_role_id: user.access_role.id, is_active: user.is_active } : undefined,
  })

  const createMutation = useMutation({
    mutationFn: (values: CreateUserFormValues) => usersService.create(values),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      navigate(`/admin/users/${created.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo crear el usuario')),
  })

  const updateMutation = useMutation({
    mutationFn: (values: EditUserFormValues) => usersService.update(id!, values),
    onSuccess: (updated) => {
      queryClient.setQueryData(['users', id], updated)
      queryClient.invalidateQueries({ queryKey: ['users'], exact: false })
      setServerError(null)
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo actualizar el usuario')),
  })

  const resetPasswordMutation = useMutation({
    mutationFn: (newPassword: string) => usersService.resetPassword(id!, newPassword),
    onSuccess: () => {
      setResetModalOpen(false)
      setResetError(null)
    },
    onError: (error) => setResetError(extractErrorMessage(error, 'No se pudo restablecer la contraseña')),
  })

  const permissionMutation = useMutation({
    mutationFn: ({ permission, grant }: { permission: Permission; grant: boolean }) =>
      grant ? usersService.grantPermission(id!, permission) : usersService.revokePermission(id!, permission),
    onSuccess: (updated) => {
      queryClient.setQueryData(['users', id], updated)
      setPermissionError(null)
    },
    onError: (error) => setPermissionError(extractErrorMessage(error, 'No se pudo actualizar el permiso')),
  })

  if (isEdit && isLoading) {
    return <PageWrapper title="Usuario"><div className="flex justify-center py-12"><Spinner /></div></PageWrapper>
  }

  return (
    <PageWrapper title={isEdit ? user?.email ?? 'Usuario' : 'Nuevo usuario'}>
      <div className="flex max-w-4xl flex-col gap-4">
        {isEdit ? (
          <form id="user-edit-form" onSubmit={editForm.handleSubmit((values) => updateMutation.mutate(values))} className="flex flex-col gap-4">
            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <SectionHeading icon={ContactRound} title="Información de la cuenta" description="Identidad y acceso del usuario dentro de GACI." />
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Input
                    label="Correo electrónico"
                    type="email"
                    autoComplete="username"
                    error={editForm.formState.errors.email?.message}
                    {...editForm.register('email')}
                  />
                  <p className="text-xs leading-5 text-gaci-muted">Se usa para iniciar sesión y debe ser único.</p>
                </div>
                <Input label="Nombre completo" error={editForm.formState.errors.full_name?.message} {...editForm.register('full_name')} />
                <Controller
                  control={editForm.control}
                  name="access_role_id"
                  render={({ field }) => (
                    <Select
                      label="Rol de acceso"
                      options={roleOptions}
                      value={field.value ?? ''}
                      name={field.name}
                      onChange={(event) => field.onChange(event.target.value)}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      error={editForm.formState.errors.access_role_id?.message}
                    />
                  )}
                />
                <label className="flex min-h-11 items-center justify-between gap-4 rounded-xl border border-gaci-border px-3.5 py-2.5">
                  <span>
                    <span className="block text-xs font-semibold text-brand-black">Usuario activo</span>
                    <span className="mt-0.5 block text-[11px] text-gaci-muted">Puede iniciar sesión en GACI.</span>
                  </span>
                  <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...editForm.register('is_active')} />
                </label>
              </div>
            </section>

            {serverError && <p role="alert" className="rounded-xl bg-gaci-danger/10 px-4 py-3 text-sm text-gaci-danger">{serverError}</p>}

          </form>
        ) : (
          <form onSubmit={createForm.handleSubmit((values) => createMutation.mutate(values))} className="flex flex-col gap-4">
            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <SectionHeading icon={UserRound} title="Perfil del usuario" description="Nombre e identidad de inicio de sesión para la nueva cuenta." />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Nombre completo" error={createForm.formState.errors.full_name?.message} {...createForm.register('full_name')} />
                <Input label="Correo electrónico" type="email" error={createForm.formState.errors.email?.message} {...createForm.register('email')} />
                <Input label="Contraseña inicial" type="password" autoComplete="new-password" error={createForm.formState.errors.password?.message} {...createForm.register('password')} />
              </div>
            </section>

            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <SectionHeading icon={ShieldCheck} title="Rol y acceso" description="El rol define los permisos iniciales de la cuenta." />
              <div className="max-w-md">
                <Controller
                  control={createForm.control}
                  name="access_role_id"
                  render={({ field }) => (
                    <Select
                      label="Rol de acceso"
                      options={roleOptions.filter((option) => roles?.find((role) => role.id === option.value)?.is_active)}
                      value={field.value ?? ''}
                      name={field.name}
                      onChange={(event) => field.onChange(event.target.value)}
                      onBlur={field.onBlur}
                      ref={field.ref}
                      error={createForm.formState.errors.access_role_id?.message}
                    />
                  )}
                />
              </div>
              <p className="mt-4 rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">
                Los permisos base dependen del rol y pueden complementarse después desde la ficha del usuario.
              </p>
            </section>

            {serverError && <p role="alert" className="rounded-xl bg-gaci-danger/10 px-4 py-3 text-sm text-gaci-danger">{serverError}</p>}
            <div className="flex justify-end gap-2 border-t border-gaci-border pt-4">
              <Button type="button" variant="secondary" onClick={() => navigate('/admin/users')}>Cancelar</Button>
              <Button type="submit" disabled={createMutation.isPending}>{createMutation.isPending ? 'Creando...' : 'Crear usuario'}</Button>
            </div>
          </form>
        )}

        {isEdit && user && hasPermission(Permission.ROLE_MANAGE) && (
          <details className="group rounded-2xl border border-gaci-border bg-white shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 marker:hidden sm:p-6 [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
                  <ShieldCheck size={19} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-brand-black">Permisos adicionales</span>
                  <span className="mt-1 block text-xs leading-5 text-gaci-muted">Permisos heredados de {user.access_role.name} están marcados y no se pueden quitar aquí.</span>
                </span>
              </span>
              <ChevronDown size={18} className="shrink-0 text-gaci-muted transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="border-t border-gaci-border px-4 pb-4 pt-4 sm:px-6 sm:pb-6">
              {permissionError && <p role="alert" className="mb-3 rounded-xl bg-gaci-danger/10 px-4 py-3 text-sm text-gaci-danger">{permissionError}</p>}
              <PermissionsPanel
                rolePermissions={user.role_permissions}
                grantedPermissions={user.permissions}
                isPending={permissionMutation.isPending}
                onToggle={(permission, grant) => permissionMutation.mutate({ permission, grant })}
              />
            </div>
          </details>
        )}

        {isEdit && user && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gaci-border pt-4">
            <Button type="button" variant="secondary" onClick={() => setResetModalOpen(true)}>
              <KeyRound size={16} className="mr-2" aria-hidden="true" />Restablecer contraseña
            </Button>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => navigate('/admin/users')}>Cancelar</Button>
              <Button type="submit" form="user-edit-form" disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Guardando...' : 'Guardar cambios'}</Button>
            </div>
          </div>
        )}
      </div>

      {isEdit && (
        <ResetPasswordModal
          isOpen={isResetModalOpen}
          onClose={() => setResetModalOpen(false)}
          isSubmitting={resetPasswordMutation.isPending}
          error={resetError}
          onConfirm={(newPassword) => resetPasswordMutation.mutate(newPassword)}
        />
      )}
    </PageWrapper>
  )
}
