import { useMutation, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useState, type FormEvent } from 'react'
import { BadgeCheck, CalendarDays, CheckCircle2, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { PageWrapper } from '../../components/layout/PageWrapper'
import { Spinner } from '../../components/ui/Spinner'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { usersService } from '../../services/users.service'
import { PERMISSION_GROUPS, PERMISSION_LABELS } from '../../utils/permission-catalog'
import { Role } from '../../utils/permissions'
import type { Permission } from '../../utils/permissions'
import { formatDate } from '../../utils/formatters'

const OPERATIONAL_ROLE_LABELS: Record<Role, string> = {
  [Role.ADMIN]: 'Administrador',
  [Role.COMERCIAL]: 'Comercial',
  [Role.OPERACIONES]: 'Operaciones',
}

const PASSWORD_REQUIREMENTS = [
  { label: 'Mínimo 8 caracteres', test: (value: string) => value.length >= 8 },
  { label: 'Al menos una letra minúscula', test: (value: string) => /[a-z]/.test(value) },
  { label: 'Al menos una letra mayúscula', test: (value: string) => /[A-Z]/.test(value) },
  { label: 'Al menos un número', test: (value: string) => /[0-9]/.test(value) },
  { label: 'Al menos un carácter especial (por ejemplo: !, @, #)', test: (value: string) => /[^A-Za-z0-9\s]/.test(value) },
  { label: 'Sin espacios', test: (value: string) => /^\S*$/.test(value) },
]

export function ProfilePage() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordChanged, setPasswordChanged] = useState(false)
  const changePassword = useMutation({
    mutationFn: () => usersService.changeOwnPassword(currentPassword, newPassword),
    onSuccess: () => {
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordError('')
      setPasswordChanged(true)
    },
    onError: (error: unknown) => {
      const message = axios.isAxiosError(error) ? error.response?.data?.error?.message : undefined
      setPasswordError(message || 'No se pudo cambiar la contraseña. Inténtalo de nuevo.')
      setPasswordChanged(false)
    },
  })
  const { data: user, isLoading, isError } = useQuery({
    queryKey: ['user-profile'],
    queryFn: usersService.getMe,
  })

  if (isLoading) {
    return <PageWrapper title="Mi perfil" contentClassName="max-w-5xl"><div className="flex justify-center py-16"><Spinner /></div></PageWrapper>
  }

  if (isError || !user) {
    return (
      <PageWrapper title="Mi perfil" contentClassName="max-w-5xl">
        <div role="alert" className="rounded-2xl border border-gaci-danger/20 bg-gaci-danger/5 p-5 text-sm text-gaci-danger">
          No se pudo cargar la información de tu perfil. Actualiza la página para intentarlo de nuevo.
        </div>
      </PageWrapper>
    )
  }

  const initials = user.full_name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  const effectivePermissions = new Set<Permission>(user.permissions)
  const permissionGroups = PERMISSION_GROUPS.map((group) => ({
    ...group,
    permissions: group.permissions.filter((permission) => effectivePermissions.has(permission)),
  })).filter((group) => group.permissions.length > 0)

  function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setPasswordChanged(false)
    if (!PASSWORD_REQUIREMENTS.every(({ test }) => test(newPassword))) {
      setPasswordError('La nueva contraseña todavía no cumple todos los requisitos indicados.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('La confirmación no coincide con la nueva contraseña.')
      return
    }
    if (currentPassword === newPassword) {
      setPasswordError('La nueva contraseña debe ser diferente de la actual.')
      return
    }
    changePassword.mutate()
  }

  return (
    <PageWrapper title="Mi perfil" contentClassName="max-w-5xl">
      <div className="flex flex-col gap-5">
        <section className="flex flex-col gap-4 rounded-2xl border border-gaci-border bg-white p-5 sm:flex-row sm:items-center sm:p-6">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-green text-xl font-bold text-brand-black" aria-hidden="true">
            {initials || <UserRound size={26} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gaci-muted">Tu cuenta GACI</p>
            <h2 className="mt-1 truncate text-xl font-semibold tracking-tight text-brand-black">{user.full_name}</h2>
            <p className="mt-1 truncate text-sm text-gaci-muted">{user.email}</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-green/50 px-3 py-1.5 text-sm font-semibold text-brand-green-action">
            <BadgeCheck size={16} aria-hidden="true" />
            {user.access_role?.name ?? OPERATIONAL_ROLE_LABELS[user.role]}
          </span>
        </section>

        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
          <section className="rounded-2xl border border-gaci-border bg-white p-5 sm:p-6" aria-labelledby="profile-data-title">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green/50 text-brand-black"><UserRound size={19} aria-hidden="true" /></span>
              <div>
                <h3 id="profile-data-title" className="text-base font-semibold text-brand-black">Información de la cuenta</h3>
                <p className="mt-0.5 text-xs text-gaci-muted">Datos asociados a tu usuario.</p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-gaci-border">
              <div className="flex items-start gap-3 py-4 first:pt-0">
                <Mail size={17} className="mt-0.5 shrink-0 text-gaci-muted" aria-hidden="true" />
                <div className="min-w-0"><dt className="text-xs text-gaci-muted">Correo electrónico</dt><dd className="mt-1 break-all text-sm font-medium text-brand-black">{user.email}</dd></div>
              </div>
              <div className="flex items-start gap-3 py-4">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-gaci-muted" aria-hidden="true" />
                <div className="min-w-0"><dt className="text-xs text-gaci-muted">Rol asignado</dt><dd className="mt-1 text-sm font-medium text-brand-black">{user.access_role?.name ?? 'Sin rol'}</dd></div>
              </div>
              <div className="flex items-start gap-3 py-4">
                <UserRound size={17} className="mt-0.5 shrink-0 text-gaci-muted" aria-hidden="true" />
                <div className="min-w-0"><dt className="text-xs text-gaci-muted">Perfil operativo</dt><dd className="mt-1 text-sm font-medium text-brand-black">{OPERATIONAL_ROLE_LABELS[user.role]}</dd></div>
              </div>
              <div className="flex items-start gap-3 py-4 last:pb-0">
                <CalendarDays size={17} className="mt-0.5 shrink-0 text-gaci-muted" aria-hidden="true" />
                <div className="min-w-0"><dt className="text-xs text-gaci-muted">Miembro desde</dt><dd className="mt-1 text-sm font-medium text-brand-black">{formatDate(user.created_at)}</dd></div>
              </div>
            </dl>
            <p className="mt-5 rounded-xl bg-gaci-background px-3.5 py-3 text-xs leading-5 text-gaci-muted">
              El perfil operativo identifica el flujo interno que usa GACI. El rol y sus permisos definen las funciones disponibles para tu cuenta.
            </p>
          </section>

          <section className="rounded-2xl border border-gaci-border bg-white p-5 sm:p-6" aria-labelledby="profile-permissions-title">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green/50 text-brand-black"><KeyRound size={19} aria-hidden="true" /></span>
              <div>
                <h3 id="profile-permissions-title" className="text-base font-semibold text-brand-black">Acceso y permisos</h3>
                <p className="mt-0.5 text-xs text-gaci-muted">Funciones que tu cuenta puede utilizar.</p>
              </div>
            </div>

            {permissionGroups.length ? (
              <div className="mt-5 flex flex-col gap-5">
                {permissionGroups.map((group) => (
                  <div key={group.title}>
                    <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-gaci-muted">{group.title}</h4>
                    <ul className="mt-2.5 flex flex-wrap gap-2">
                      {group.permissions.map((permission) => (
                        <li key={permission} className="rounded-lg border border-gaci-border bg-gaci-background/60 px-3 py-2 text-xs font-medium text-brand-black">
                          {PERMISSION_LABELS[permission]}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-5 rounded-xl bg-gaci-background px-4 py-5 text-sm text-gaci-muted">Tu cuenta no tiene permisos asignados actualmente.</p>
            )}
            <p className="mt-5 border-t border-gaci-border pt-4 text-xs leading-5 text-gaci-muted">
              Esta página es solo de consulta. Para solicitar un cambio de acceso, comunícate con la persona administradora de GACI.
            </p>
          </section>
        </div>

        <section className="rounded-2xl border border-gaci-border bg-white p-5 sm:p-6" aria-labelledby="change-password-title">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-green/50 text-brand-black"><LockKeyhole size={19} aria-hidden="true" /></span>
            <div>
              <h3 id="change-password-title" className="text-base font-semibold text-brand-black">Cambiar contraseña</h3>
              <p className="mt-0.5 text-xs text-gaci-muted">Confirma tu contraseña actual para proteger tu cuenta.</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="mt-5 flex flex-col gap-4">
            <div className="grid gap-4 md:grid-cols-3">
              <Input id="current-password" label="Contraseña actual" type="password" showPasswordToggle autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
              <Input id="new-password" label="Nueva contraseña" type="password" showPasswordToggle autoComplete="new-password" value={newPassword} onChange={(event) => { setNewPassword(event.target.value); setPasswordChanged(false) }} minLength={8} required />
              <Input id="confirm-password" label="Confirmar nueva contraseña" type="password" showPasswordToggle autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required />
            </div>
            <div className="rounded-xl bg-gaci-background/70 p-4" aria-live="polite">
              <p className="text-xs font-semibold text-brand-black">La nueva contraseña debe tener:</p>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {PASSWORD_REQUIREMENTS.map(({ label, test }) => {
                  const isSatisfied = test(newPassword)
                  return (
                    <li key={label} className={`flex items-center gap-2 text-xs ${isSatisfied ? 'text-brand-green-action' : 'text-gaci-muted'}`}>
                      <CheckCircle2 size={15} className={isSatisfied ? 'text-brand-green-action' : 'text-gaci-border'} aria-hidden="true" />
                      {label}
                    </li>
                  )
                })}
              </ul>
              <p className="mt-3 text-xs leading-5 text-gaci-muted">Al cambiarla, se cerrarán tus otras sesiones activas.</p>
            </div>
            {passwordError && <div role="alert" className="rounded-xl border border-gaci-danger/20 bg-gaci-danger/5 px-4 py-3 text-sm text-gaci-danger">{passwordError}</div>}
            {passwordChanged && <div role="status" className="flex items-center gap-2 rounded-xl border border-brand-green-action/20 bg-brand-green/30 px-4 py-3 text-sm text-brand-green-action"><CheckCircle2 size={17} aria-hidden="true" />Tu contraseña se actualizó correctamente.</div>}
            <div className="flex justify-end border-t border-gaci-border pt-4">
              <Button type="submit" disabled={changePassword.isPending}>
                {changePassword.isPending ? <><Spinner /> Actualizando…</> : <><KeyRound size={16} className="mr-2" aria-hidden="true" />Actualizar contraseña</>}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </PageWrapper>
  )
}
