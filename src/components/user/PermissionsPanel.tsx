import { Permission } from '../../utils/permissions'
import { PERMISSION_LABELS } from '../../utils/permission-catalog'

interface PermissionsPanelProps {
  rolePermissions: Permission[]
  grantedPermissions: Permission[]
  onToggle: (permission: Permission, grant: boolean) => void
  isPending?: boolean
}

export function PermissionsPanel({ rolePermissions, grantedPermissions, onToggle, isPending }: PermissionsPanelProps) {
  const roleDefaults = new Set(rolePermissions)
  const granted = new Set(grantedPermissions)

  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {Object.values(Permission).map((permission) => {
        const isRoleDefault = roleDefaults.has(permission)
        const isChecked = isRoleDefault || granted.has(permission)

        return (
          <label
            key={permission}
            className={`flex min-h-14 items-center gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
              isRoleDefault
                ? 'border-gaci-border bg-gaci-background/70 text-gaci-muted'
                : isChecked
                  ? 'border-brand-green-action/40 bg-brand-green/20 text-brand-black'
                  : 'border-gaci-border bg-white text-brand-black hover:bg-gaci-background/50'
            }`}
          >
            <input
              type="checkbox"
              className="h-4 w-4 shrink-0 accent-brand-green-action"
              checked={isChecked}
              disabled={isRoleDefault || isPending}
              onChange={(event) => onToggle(permission, event.target.checked)}
            />
            <span className="min-w-0 flex-1 text-xs font-medium leading-5">{PERMISSION_LABELS[permission]}</span>
            {isRoleDefault && <span className="shrink-0 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-gaci-muted">Del rol</span>}
          </label>
        )
      })}
    </div>
  )
}
