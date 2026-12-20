import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AlertTriangle, ChevronDown, FilePlus2, Home, LogOut, Menu, Settings, UserRound, X } from 'lucide-react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import { usePermissions } from '../../hooks/usePermissions'
import { GaciLogo } from '../ui/GaciLogo'
import { Permission } from '../../utils/permissions'

interface HeaderProps {
  onMenuClick: () => void
}

function getRoleLabel(role: string) {
  if (role === 'ADMIN') return 'Administrador'
  if (role === 'COMERCIAL') return 'Equipo comercial'
  if (role === 'OPERACIONES') return 'Operaciones'
  return role
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth()
  const { hasPermission } = usePermissions()
  const accountMenuRef = useRef<HTMLDetailsElement>(null)
  const cancelLogoutRef = useRef<HTMLButtonElement>(null)
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false)
  const initials = user?.full_name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
  const canCreateQuotation =
    hasPermission(Permission.QUOTATION_CREATE) || hasPermission(Permission.QUOTATION_CREATE_DRAFT)

  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !accountMenuRef.current?.contains(event.target)) {
        if (accountMenuRef.current) accountMenuRef.current.open = false
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (isLogoutDialogOpen) setIsLogoutDialogOpen(false)
      else if (accountMenuRef.current) accountMenuRef.current.open = false
    }

    document.addEventListener('pointerdown', handleOutsidePointer)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointer)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isLogoutDialogOpen])

  useEffect(() => {
    if (isLogoutDialogOpen) cancelLogoutRef.current?.focus()
  }, [isLogoutDialogOpen])

  function closeAccountMenu() {
    if (accountMenuRef.current) accountMenuRef.current.open = false
  }

  function confirmLogout() {
    setIsLogoutDialogOpen(false)
    logout()
  }

  return (
    <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center justify-between border-b border-gaci-border bg-white/95 px-3 backdrop-blur sm:px-5 lg:px-8">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-gaci-control text-gaci-muted transition hover:bg-gaci-background hover:text-brand-black focus-visible:outline-2 focus-visible:outline-brand-green-action lg:hidden"
          aria-label="Abrir navegación"
        >
          <Menu size={21} aria-hidden="true" />
        </button>
        <Link
          to="/"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-gaci-control text-gaci-muted transition hover:bg-brand-green/60 hover:text-brand-black focus-visible:outline-2 focus-visible:outline-brand-green-action lg:hidden"
          aria-label="Ir al inicio"
          title="Inicio"
        >
          <Home size={18} strokeWidth={1.9} aria-hidden="true" />
        </Link>
        <Link to="/" aria-label="Ir al inicio de GACI" className="hidden rounded-sm focus-visible:outline-2 focus-visible:outline-brand-green-action lg:block">
          <GaciLogo className="h-[56px] w-[min(180px,calc(100vw-12rem))]" />
        </Link>
      </div>

      {user && (
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {canCreateQuotation && (
            <Link
              to="/quotations/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-black px-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-black/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green-action sm:px-4"
            >
              <FilePlus2 size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Nueva cotización</span>
              <span className="sr-only sm:hidden">Nueva cotización</span>
            </Link>
          )}

          <details ref={accountMenuRef} className="group relative">
            <summary
              className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-xl border border-transparent px-1.5 transition hover:border-gaci-border hover:bg-gaci-background focus-visible:outline-2 focus-visible:outline-brand-green-action sm:gap-2.5 sm:px-2"
              aria-label="Abrir menú de cuenta"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green text-xs font-bold text-brand-black" aria-hidden="true">
                {initials}
              </span>
              <span className="hidden max-w-36 text-left md:block">
                <span className="block truncate text-xs font-semibold text-brand-black">{user.full_name}</span>
                <span className="mt-0.5 block text-[10px] text-gaci-muted">{user.access_role?.name ?? getRoleLabel(user.role)}</span>
              </span>
              <ChevronDown size={15} className="hidden text-gaci-muted transition group-open:rotate-180 md:block" aria-hidden="true" />
            </summary>

            <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(248px,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-gaci-border bg-white shadow-[0_16px_48px_-20px_rgba(29,29,29,0.32)]">
              <div className="border-b border-gaci-border bg-gaci-background/70 px-3.5 py-3">
                <p className="truncate text-[13px] font-semibold text-brand-black">{user.full_name}</p>
                <p className="mt-0.5 truncate text-[11px] text-gaci-muted">{user.email}</p>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-green/70 px-2 py-0.5 text-[10px] font-medium text-brand-green-action">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-green-action" aria-hidden="true" />
                  {user.access_role?.name ?? getRoleLabel(user.role)}
                </span>
              </div>
              <div className="p-1.5">
                <Link to="/" onClick={closeAccountMenu} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-gaci-muted transition-colors duration-200 hover:bg-gaci-background hover:text-brand-black">
                  <Home size={16} aria-hidden="true" />
                  Ir al inicio
                </Link>
                <Link to="/profile" onClick={closeAccountMenu} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-gaci-muted transition-colors duration-200 hover:bg-brand-green/35 hover:text-brand-black">
                  <UserRound size={16} aria-hidden="true" />
                  Mi perfil
                </Link>
                <Link to="/settings" onClick={closeAccountMenu} className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] text-gaci-muted transition-colors duration-200 hover:bg-brand-green/35 hover:text-brand-black">
                  <Settings size={16} aria-hidden="true" />
                  Configuración
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    closeAccountMenu()
                    setIsLogoutDialogOpen(true)
                  }}
                  className="group/logout flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-gaci-muted transition-all duration-200 ease-out hover:translate-x-0.5 hover:bg-gaci-danger/10 hover:text-gaci-danger focus-visible:bg-gaci-danger/10 focus-visible:text-gaci-danger focus-visible:outline-none"
                >
                  <LogOut size={16} className="transition-transform duration-200 group-hover/logout:translate-x-0.5" aria-hidden="true" />
                  Cerrar sesión
                </button>
              </div>
            </div>
          </details>
        </div>
      )}

      {isLogoutDialogOpen && createPortal((
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-black/45 p-4 backdrop-blur-[3px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsLogoutDialogOpen(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-dialog-title"
            aria-describedby="logout-dialog-description"
            className="w-full max-w-[400px] overflow-hidden rounded-3xl border border-gaci-border bg-white shadow-[0_24px_80px_-24px_rgba(29,29,29,0.45)] animate-in fade-in zoom-in-95 duration-200"
          >
            <div className="relative px-6 pb-5 pt-7 text-center sm:px-8">
              <button
                type="button"
                onClick={() => setIsLogoutDialogOpen(false)}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-gaci-muted transition-colors hover:bg-gaci-background hover:text-brand-black"
                aria-label="Cancelar y cerrar diálogo"
              >
                <X size={18} aria-hidden="true" />
              </button>
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gaci-danger/10 text-gaci-danger">
                <AlertTriangle size={25} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h2 id="logout-dialog-title" className="mt-5 text-lg font-semibold text-brand-black">¿Cerrar sesión?</h2>
              <p id="logout-dialog-description" className="mx-auto mt-2 max-w-[300px] text-sm leading-6 text-gaci-muted">
                Se cerrará tu sesión actual y volverás a la pantalla de inicio de sesión.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-2 border-t border-gaci-border bg-gaci-background/50 p-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                ref={cancelLogoutRef}
                type="button"
                onClick={() => setIsLogoutDialogOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-gaci-border bg-white px-4 text-sm font-medium text-brand-black transition-colors hover:bg-gaci-background focus-visible:outline-2 focus-visible:outline-brand-green-action"
              >
                Seguir aquí
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-gaci-danger px-4 text-sm font-semibold text-white transition-colors hover:bg-gaci-danger/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gaci-danger"
              >
                <LogOut size={16} aria-hidden="true" />
                Cerrar sesión
              </button>
            </div>
          </section>
        </div>
      ), document.body)}
    </header>
  )
}
