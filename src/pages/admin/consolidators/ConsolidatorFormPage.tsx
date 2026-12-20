import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { Building2, ContactRound } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { FieldRenderer, type AdminFieldConfig } from '../../../components/admin/FieldRenderer'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog'
import { Spinner } from '../../../components/ui/Spinner'
import { usePermissions } from '../../../hooks/usePermissions'
import { consolidatorsService } from '../../../services/master-data/consolidators.service'
import { cleanPayload } from '../../../utils/clean-payload'
import { Permission } from '../../../utils/permissions'
import { consolidatorSchema, type ConsolidatorFormValues } from './consolidator.schema'

const FIELDS: AdminFieldConfig<ConsolidatorFormValues>[] = [
  { name: 'name', label: 'Nombre', type: 'text' },
  { name: 'description', label: 'Descripción', type: 'textarea' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Teléfono', type: 'text' },
]

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

export function ConsolidatorFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(Permission.MASTER_DATA_EDIT)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isDeleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['consolidators', id],
    queryFn: () => consolidatorsService.getById(id!),
    enabled: isEdit,
  })

  const { register, handleSubmit, formState: { errors } } = useForm<ConsolidatorFormValues>({
    resolver: zodResolver(consolidatorSchema),
    values: data
      ? { name: data.name, description: data.description ?? '', email: data.email ?? '', phone: data.phone ?? '', is_active: data.is_active }
      : { name: '', description: '', email: '', phone: '', is_active: true },
  })

  const saveMutation = useMutation({
    mutationFn: (values: ConsolidatorFormValues) => {
      const payload = cleanPayload(values)
      return isEdit ? consolidatorsService.update(id!, payload) : consolidatorsService.create(payload as never)
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['consolidators'] })
      navigate(`/admin/consolidators/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  const deleteMutation = useMutation({
    mutationFn: () => consolidatorsService.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consolidators'] })
      navigate('/admin/consolidators')
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo eliminar')),
  })

  if (isEdit && isLoading) {
    return (
      <PageWrapper title="Consolidador"><div className="flex justify-center py-12"><Spinner /></div></PageWrapper>
    )
  }

  return (
    <AdminFormShell
      title={isEdit ? data?.name ?? 'Consolidador' : 'Nuevo consolidador'}
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/consolidators')}
      formClassName="max-w-4xl"
      extraActions={
        isEdit &&
        canEdit && (
          <Button type="button" variant="danger" onClick={() => setDeleteOpen(true)}>
            Eliminar
          </Button>
        )
      }
    >
      <fieldset disabled={!canEdit} className="flex flex-col gap-4 border-0 p-0">
        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Building2 size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Información del consolidador</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Nombre y descripción para identificar sus servicios logísticos.</p>
            </div>
          </div>
          <div className="flex flex-col gap-4">
            <FieldRenderer fields={[FIELDS[0]!]} register={register} errors={errors} />
            <FieldRenderer fields={[FIELDS[1]!]} register={register} errors={errors} />
          </div>
        </section>

        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <ContactRound size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Datos de contacto</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Canales para comunicarse con el consolidador.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRenderer fields={[FIELDS[2]!, FIELDS[3]!]} register={register} errors={errors} />
          </div>
        </section>

        {isEdit && (
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-6">
            <span>
              <span className="block text-sm font-semibold text-brand-black">Consolidador activo</span>
              <span className="mt-1 block text-xs text-gaci-muted">Los inactivos no estarán disponibles para nuevas cotizaciones.</span>
            </span>
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
          </label>
        )}
      </fieldset>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Eliminar consolidador"
        message="¿Confirmas eliminar este consolidador? Esta acción es reversible solo por soporte."
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false)
          deleteMutation.mutate()
        }}
      />
    </AdminFormShell>
  )
}
