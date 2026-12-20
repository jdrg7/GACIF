import type { Permission, Role } from '../utils/permissions'

export interface AccessRole {
  id: string
  code: string
  name: string
  description: string | null
  base_role: Role
  is_system: boolean
  is_active: boolean
  permissions: Permission[]
  user_count: number
  created_at: string
  updated_at: string
}

export interface CreateAccessRoleInput {
  name: string
  description?: string
  base_role: Role
  permissions: Permission[]
}

export interface UpdateAccessRoleInput extends Partial<CreateAccessRoleInput> {
  is_active?: boolean
}
