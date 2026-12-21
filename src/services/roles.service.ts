import { api } from './api'
import type { AccessRole, CreateAccessRoleInput, UpdateAccessRoleInput } from '../types/role'

export const rolesService = {
  list: async () => {
    const response = await api.get<{ data: AccessRole[] }>('/roles')
    return response.data.data
  },
  getById: async (id: string) => {
    const response = await api.get<{ data: AccessRole }>(`/roles/${id}`)
    return response.data.data
  },
  create: async (input: CreateAccessRoleInput) => {
    const response = await api.post<{ data: AccessRole }>('/roles', input)
    return response.data.data
  },
  update: async (id: string, input: UpdateAccessRoleInput) => {
    const response = await api.patch<{ data: AccessRole }>(`/roles/${id}`, input)
    return response.data.data
  },
  remove: async (id: string) => {
    await api.delete(`/roles/${id}`)
  },
}
