import {
  ArrowLeftRight,
  Boxes,
  Building2,
  Coins,
  Globe2,
  Settings2,
  ShieldCheck,
  Users,
  WalletCards,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'
import { Link } from 'react-router'
import { PageWrapper } from '../../components/layout/PageWrapper'
import { usePermissions } from '../../hooks/usePermissions'
import { Permission } from '../../utils/permissions'

interface SettingLink {
  label: string
  description: string
  to: string
  icon: LucideIcon
  permission: Permission
}

const GROUPS: { title: string; links: SettingLink[] }[] = [
  {
    title: 'Datos maestros',
    links: [
      { label: 'Clientes', description: 'Administra la información de los clientes.', to: '/admin/clients', icon: Building2, permission: Permission.MASTER_DATA_VIEW },
      { label: 'Pallets', description: 'Configura los tipos de pallet disponibles.', to: '/admin/pallets', icon: Boxes, permission: Permission.MASTER_DATA_VIEW },
      { label: 'Consolidadores', description: 'Administra los consolidadores disponibles.', to: '/admin/consolidators', icon: Warehouse, permission: Permission.MASTER_DATA_VIEW },
      { label: 'Agentes aduaneros', description: 'Administra los agentes aduaneros.', to: '/admin/customs-agents', icon: Users, permission: Permission.MASTER_DATA_VIEW },
      { label: 'Países', description: 'Consulta los países configurados.', to: '/admin/countries', icon: Globe2, permission: Permission.MASTER_DATA_VIEW },
      { label: 'Monedas', description: 'Consulta las monedas disponibles.', to: '/admin/currencies', icon: Coins, permission: Permission.MASTER_DATA_VIEW },
      { label: 'Tipos de cambio', description: 'Revisa los tipos de cambio registrados.', to: '/admin/exchange-rates', icon: ArrowLeftRight, permission: Permission.MASTER_DATA_VIEW },
    ],
  },
  {
    title: 'Tarifas y acceso',
    links: [
      { label: 'Tarifas de consolidador', description: 'Consulta y administra las tarifas de consolidación.', to: '/admin/tariffs/consolidator', icon: WalletCards, permission: Permission.TARIFF_VIEW },
      { label: 'Tarifas de agente aduanero', description: 'Consulta y administra las tarifas aduaneras.', to: '/admin/tariffs/customs-agent', icon: WalletCards, permission: Permission.TARIFF_VIEW },
      { label: 'Usuarios', description: 'Administra las cuentas y accesos del equipo.', to: '/admin/users', icon: Settings2, permission: Permission.USER_MANAGE },
      { label: 'Roles y permisos', description: 'Crea perfiles y define los permisos de cada equipo.', to: '/admin/roles', icon: ShieldCheck, permission: Permission.ROLE_MANAGE },
    ],
  },
]

export function SettingsPage() {
  const { hasPermission } = usePermissions()

  return (
    <PageWrapper title="Configuración" contentClassName="max-w-6xl">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <p className="max-w-2xl text-sm leading-6 text-gaci-muted">
          Administra los catálogos, tarifas y accesos que utiliza GACI para preparar cotizaciones.
        </p>

        {GROUPS.map((group) => {
          const links = group.links.filter(({ permission }) => hasPermission(permission))
          if (!links.length) return null

          return (
            <section key={group.title} aria-label={group.title} className="flex flex-col gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-gaci-muted">{group.title}</h2>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {links.map(({ label, description, to, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className="group flex min-h-24 items-start gap-3 rounded-2xl border border-gaci-border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-green-action/40 hover:shadow-[0_12px_30px_-20px_rgba(29,29,29,0.35)] focus-visible:outline-2 focus-visible:outline-brand-green-action"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/50 text-brand-black transition-colors group-hover:bg-brand-green">
                      <Icon size={19} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-brand-black">{label}</span>
                      <span className="mt-1 block text-xs leading-5 text-gaci-muted">{description}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </PageWrapper>
  )
}
