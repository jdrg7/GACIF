import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { Building2, ContactRound, MapPinned } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { FieldRenderer, type AdminFieldConfig } from '../../../components/admin/FieldRenderer'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog'
import { Spinner } from '../../../components/ui/Spinner'
import { usePermissions } from '../../../hooks/usePermissions'
import { clientsService } from '../../../services/master-data/clients.service'
import { countriesService } from '../../../services/master-data/countries.service'
import { cleanPayload } from '../../../utils/clean-payload'
import { Permission } from '../../../utils/permissions'
import { clientSchema, type ClientFormValues } from './client.schema'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

export function ClientFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(Permission.MASTER_DATA_EDIT)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isDeleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['clients', id],
    queryFn: () => clientsService.getById(id!),
    enabled: isEdit,
  })
  const { data: countries } = useQuery({ queryKey: ['countries', { limit: 100 }], queryFn: () => countriesService.list({ limit: 100 }) })

  const FIELDS: AdminFieldConfig<ClientFormValues>[] = [
    { name: 'name', label: 'Nombre', type: 'text' },
    { name: 'tax_id', label: 'RTN/NIT', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Teléfono', type: 'text' },
    { name: 'address', label: 'Dirección', type: 'textarea' },
    {
      name: 'country_id',
      label: 'País',
      type: 'select',
      options: [{ value: '', label: 'Selecciona...' }, ...(countries?.data ?? []).map((c) => ({ value: c.id, label: c.name }))],
    },
  ]

  const { register, handleSubmit, formState: { errors } } = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    values: data
      ? {
          name: data.name,
          tax_id: data.tax_id ?? '',
          email: data.email ?? '',
          phone: data.phone ?? '',
          address: data.address ?? '',
          country_id: data.country_id,
          is_active: data.is_active,
        }
      : { name: '', tax_id: '', email: '', phone: '', address: '', country_id: '', is_active: true },
  })

  const saveMutation = useMutation({
    mutationFn: (values: ClientFormValues) => {
      const payload = cleanPayload(values)
      return isEdit ? clientsService.update(id!, payload) : clientsService.create(payload as never)
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      navigate(`/admin/clients/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  const deleteMutation = useMutation({
    mutationFn: () => clientsService.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      navigate('/admin/clients')
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo eliminar')),
  })

  if (isEdit && isLoading) {
    return (
      <PageWrapper title="Cliente"><div className="flex justify-center py-12"><Spinner /></div></PageWrapper>
    )
  }

  return (
    <AdminFormShell
      title={isEdit ? data?.name ?? 'Cliente' : 'Nuevo cliente'}
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/clients')}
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
              <h2 className="text-sm font-semibold text-brand-black">Identificación del cliente</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Datos principales para identificarlo en las cotizaciones.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRenderer fields={[FIELDS[0]!, FIELDS[1]!]} register={register} errors={errors} />
          </div>
        </section>

        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <ContactRound size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Contacto y dirección</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Canales de contacto y ubicación registrada del cliente.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRenderer fields={[FIELDS[2]!, FIELDS[3]!]} register={register} errors={errors} />
            <div className="sm:col-span-2">
              <FieldRenderer fields={[FIELDS[4]!]} register={register} errors={errors} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gray/25 text-brand-black">
              <MapPinned size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">País</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Define el país asociado a este cliente.</p>
            </div>
          </div>
          <div className="max-w-md">
            <FieldRenderer fields={[FIELDS[5]!]} register={register} errors={errors} />
          </div>
        </section>

        {isEdit && (
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-6">
            <span>
              <span className="block text-sm font-semibold text-brand-black">Cliente activo</span>
              <span className="mt-1 block text-xs text-gaci-muted">Los clientes inactivos no estarán disponibles al preparar cotizaciones.</span>
            </span>
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
          </label>
        )}
      </fieldset>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Eliminar cliente"
        message="¿Confirmas eliminar este cliente?"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false)
          deleteMutation.mutate()
        }}
      />
    </AdminFormShell>
  )
}
