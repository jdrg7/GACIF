import {
  ArrowLeftRight,
  FileText,
  LayoutDashboard,
  Package,
  Truck,
  X,
  type LucideIcon,
} from 'lucide-react'
import { NavLink } from 'react-router'
import { usePermissions } from '../../hooks/usePermissions'
import { Permission } from '../../utils/permissions'

interface SidebarLink {
  to: string
  label: string
  icon: LucideIcon
  permission?: Permission
}

interface SidebarGroup {
  label?: string
  links: SidebarLink[]
}

interface SidebarProps {
  mobile?: boolean
  onClose?: () => void
}

const GROUPS: SidebarGroup[] = [
  {
    label: 'Espacio de trabajo',
    links: [
      { to: '/dashboard', label: 'Resumen', icon: LayoutDashboard, permission: Permission.QUOTATION_VIEW },
      { to: '/quotations', label: 'Cotizaciones', icon: FileText, permission: Permission.QUOTATION_VIEW },
      { to: '/quotations/compare', label: 'Comparar por OPP', icon: ArrowLeftRight, permission: Permission.QUOTATION_COMPARE },
    ],
  },
  {
    label: 'Catálogo comercial',
    links: [
      { to: '/admin/products', label: 'Productos', icon: Package, permission: Permission.MASTER_DATA_VIEW },
      { to: '/admin/suppliers', label: 'Proveedores', icon: Truck, permission: Permission.MASTER_DATA_VIEW },
    ],
  },
]

export function Sidebar({ mobile = false, onClose }: SidebarProps) {
  const { hasPermission } = usePermissions()

  return (
    <aside className={`flex h-full flex-col border-r border-gaci-border bg-white ${mobile ? 'w-[min(18rem,calc(100vw-3rem))] shadow-2xl' : 'hidden w-[264px] shrink-0 lg:flex'}`}>
      {mobile && (
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-gaci-border px-5">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gaci-muted">Navegación</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-gaci-control text-gaci-muted transition hover:bg-gaci-background hover:text-brand-black"
            aria-label="Cerrar navegación"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
      )}

      <nav aria-label="Navegación principal" className="flex-1 overflow-y-auto px-3 py-6">
        <div className="flex flex-col gap-5">
          {GROUPS.map((group) => {
            const visibleLinks = group.links.filter((link) => !link.permission || hasPermission(link.permission))
            if (visibleLinks.length === 0) return null

            return (
              <section key={group.label} aria-label={group.label}>
                {group.label && (
                  <h2 className="mb-2.5 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-gaci-muted/75">
                    {group.label}
                  </h2>
                )}
                <div className="flex flex-col gap-1">
                  {visibleLinks.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group flex min-h-11 items-center gap-2.5 rounded-xl px-2.5 text-[13px] transition-colors ${
                          isActive
                            ? 'bg-brand-green font-semibold text-brand-black'
                            : 'font-medium text-gaci-muted hover:bg-gaci-background hover:text-brand-black'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${isActive ? 'bg-white/70 text-brand-green-action' : 'text-gaci-muted group-hover:bg-brand-green/60 group-hover:text-brand-black'}`}>
                            <Icon size={17} strokeWidth={isActive ? 2.1 : 1.8} aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1 truncate">{label}</span>
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>
              </section>
            )
          })}
        </div>
      </nav>

    </aside>
  )
}
