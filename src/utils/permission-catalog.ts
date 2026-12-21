import { Permission } from './permissions'
import type { Permission as PermissionCode } from './permissions'

export const PERMISSION_LABELS: Record<PermissionCode, string> = {
  [Permission.QUOTATION_CREATE]: 'Crear cotizaciones',
  [Permission.QUOTATION_VIEW]: 'Ver cotizaciones',
  [Permission.QUOTATION_EDIT]: 'Editar cotizaciones',
  [Permission.QUOTATION_CHANGE_STATE]: 'Cambiar estado de cotizaciones',
  [Permission.QUOTATION_CREATE_DRAFT]: 'Crear borradores',
  [Permission.QUOTATION_VIEW_OPP]: 'Consultar comparación OPP',
  [Permission.QUOTATION_EDIT_AFTER_SENT]: 'Editar cotizaciones enviadas',
  [Permission.QUOTATION_COMPARE]: 'Comparar cotizaciones',
  [Permission.MASTER_DATA_VIEW]: 'Ver datos maestros',
  [Permission.MASTER_DATA_EDIT]: 'Editar datos maestros',
  [Permission.TARIFF_VIEW]: 'Ver tarifas',
  [Permission.TARIFF_EDIT]: 'Editar tarifas',
  [Permission.USER_MANAGE]: 'Administrar usuarios',
  [Permission.ROLE_MANAGE]: 'Administrar roles y permisos',
  [Permission.COUNTRY_CONFIG_EDIT]: 'Configurar países',
  [Permission.EXCHANGE_RATE_EDIT]: 'Administrar tipos de cambio',
}

export const PERMISSION_GROUPS: { title: string; permissions: PermissionCode[] }[] = [
  { title: 'Cotizaciones', permissions: [Permission.QUOTATION_CREATE, Permission.QUOTATION_VIEW, Permission.QUOTATION_EDIT, Permission.QUOTATION_CHANGE_STATE, Permission.QUOTATION_CREATE_DRAFT, Permission.QUOTATION_VIEW_OPP, Permission.QUOTATION_EDIT_AFTER_SENT, Permission.QUOTATION_COMPARE] },
  { title: 'Datos maestros', permissions: [Permission.MASTER_DATA_VIEW, Permission.MASTER_DATA_EDIT, Permission.COUNTRY_CONFIG_EDIT] },
  { title: 'Tarifas y conversiones', permissions: [Permission.TARIFF_VIEW, Permission.TARIFF_EDIT, Permission.EXCHANGE_RATE_EDIT] },
  { title: 'Administración', permissions: [Permission.USER_MANAGE, Permission.ROLE_MANAGE] },
]
