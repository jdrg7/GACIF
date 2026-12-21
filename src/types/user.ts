import type { Role } from '../utils/permissions'
import type { Permission } from '../utils/permissions'
import type { AccessRole } from './role'

export interface UserListItem {
  id: string
  email: string
  full_name: string
  role: Role
  access_role: Pick<AccessRole, 'id' | 'code' | 'name' | 'is_system'>
  is_active: boolean
  created_at: string
}

export interface UserDetail extends UserListItem {
  permissions: Permission[]
  role_permissions: Permission[]
}

export interface CreateUserInput {
  email: string
  password: string
  full_name: string
  access_role_id: string
}

export interface UpdateUserInput {
  email?: string
  full_name?: string
  access_role_id?: string
  is_active?: boolean
}
