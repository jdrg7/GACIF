import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { Package, Ruler } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { FieldRenderer, type AdminFieldConfig } from '../../../components/admin/FieldRenderer'
import { Spinner } from '../../../components/ui/Spinner'
import { usePermissions } from '../../../hooks/usePermissions'
import { palletsService } from '../../../services/master-data/pallets.service'
import { Permission } from '../../../utils/permissions'
import { palletSchema, type PalletFormInput, type PalletFormValues } from './pallet.schema'

const FIELDS: AdminFieldConfig<PalletFormInput>[] = [
  { name: 'name', label: 'Nombre', type: 'text' },
  { name: 'description', label: 'Descripción', type: 'textarea' },
  { name: 'max_weight_kg', label: 'Peso máximo (KG)', type: 'number', step: '0.001' },
  { name: 'length_cm', label: 'Largo (cm)', type: 'number', step: '0.01' },
  { name: 'width_cm', label: 'Ancho (cm)', type: 'number', step: '0.01' },
  { name: 'height_cm', label: 'Alto (cm)', type: 'number', step: '0.01' },
  { name: 'volume_cft', label: 'Volumen (CFT)', type: 'number', step: '0.001' },
]

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

export function PalletFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(Permission.MASTER_DATA_EDIT)
  const [serverError, setServerError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['pallets', id],
    queryFn: () => palletsService.getById(id!),
    enabled: isEdit,
  })

  const { register, handleSubmit, formState: { errors } } = useForm<PalletFormInput, unknown, PalletFormValues>({
    resolver: zodResolver(palletSchema),
    values: data
      ? {
          name: data.name,
          description: data.description ?? '',
          max_weight_kg: data.max_weight_kg,
          length_cm: data.length_cm,
          width_cm: data.width_cm,
          height_cm: data.height_cm,
          volume_cft: data.volume_cft,
          is_active: data.is_active,
        }
      : undefined,
  })

  const saveMutation = useMutation({
    mutationFn: (values: PalletFormValues) => {
      const { description, ...rest } = values
      const payload = { ...rest, ...(description ? { description } : {}) }
      return isEdit ? palletsService.update(id!, payload) : palletsService.create(payload)
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['pallets'] })
      navigate(`/admin/pallets/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  if (isEdit && isLoading) {
    return (
      <PageWrapper title="Pallet"><div className="flex justify-center py-12"><Spinner /></div></PageWrapper>
    )
  }

  return (
    <AdminFormShell
      title={isEdit ? data?.name ?? 'Pallet' : 'Nuevo pallet'}
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/pallets')}
      formClassName="max-w-4xl"
    >
      <fieldset disabled={!canEdit} className="flex flex-col gap-4 border-0 p-0">
        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Package size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Identificación del pallet</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Nombre y descripción para reconocer este tipo de pallet en las cotizaciones.</p>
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
              <Ruler size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Dimensiones y capacidad</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Medidas, volumen y peso máximo que se usan como referencia para consolidar carga.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FieldRenderer fields={[FIELDS[2]!, FIELDS[3]!, FIELDS[4]!, FIELDS[5]!, FIELDS[6]!]} register={register} errors={errors} />
          </div>
          <p className="mt-4 rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">
            Las dimensiones deben ingresarse en centímetros; el peso y el volumen se expresan en KG y CFT.
          </p>
        </section>

        {isEdit && (
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-6">
            <span>
              <span className="block text-sm font-semibold text-brand-black">Pallet activo</span>
              <span className="mt-1 block text-xs text-gaci-muted">Los pallets inactivos no estarán disponibles en cotizaciones nuevas.</span>
            </span>
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
          </label>
        )}
      </fieldset>
    </AdminFormShell>
  )
}
