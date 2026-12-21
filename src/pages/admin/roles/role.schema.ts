import { z } from 'zod'
import { Permission, Role } from '../../../utils/permissions'

export const accessRoleSchema = z.object({
  name: z.string().trim().min(2, 'El nombre debe tener al menos 2 caracteres').max(100),
  description: z.string().trim().max(500).optional().or(z.literal('')),
  base_role: z.nativeEnum(Role),
  permissions: z.array(z.nativeEnum(Permission)),
  is_active: z.boolean().optional(),
})

export type AccessRoleFormValues = z.infer<typeof accessRoleSchema>
