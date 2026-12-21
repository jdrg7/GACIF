import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { CircleDollarSign, Globe2 } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { Spinner } from '../../../components/ui/Spinner'
import { usePermissions } from '../../../hooks/usePermissions'
import { countriesService } from '../../../services/master-data/countries.service'
import { currenciesService } from '../../../services/master-data/currencies.service'
import { Permission } from '../../../utils/permissions'
import { countrySchema, type CountryFormValues } from './country.schema'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

export function CountryFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(Permission.COUNTRY_CONFIG_EDIT)
  const [serverError, setServerError] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['countries', id],
    queryFn: () => countriesService.getById(id!),
    enabled: isEdit,
  })
  const { data: currencies } = useQuery({ queryKey: ['currencies'], queryFn: () => currenciesService.list() })
  const currencyOptions = [
    { value: '', label: 'Selecciona...' },
    ...(currencies ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` })),
  ]

  const { register, handleSubmit, formState: { errors } } = useForm<CountryFormValues>({
    resolver: zodResolver(countrySchema),
    values: data
      ? { code: data.code, name: data.name, currency_id: data.currency_id, is_active: data.is_active }
      : { code: '', name: '', currency_id: '', is_active: true },
  })

  const saveMutation = useMutation({
    mutationFn: (values: CountryFormValues) =>
      isEdit
        ? countriesService.update(id!, { name: values.name, currency_id: values.currency_id, is_active: values.is_active })
        : countriesService.create({ code: values.code, name: values.name, currency_id: values.currency_id }),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['countries'] })
      navigate(`/admin/countries/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  if (isEdit && isLoading) {
    return (
      <PageWrapper title="País"><div className="flex justify-center py-12"><Spinner /></div></PageWrapper>
    )
  }

  return (
    <AdminFormShell
      title={isEdit ? data?.name ?? 'País' : 'Nuevo país'}
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/countries')}
      formClassName="max-w-4xl"
    >
      <fieldset disabled={!canEdit} className="flex flex-col gap-4 border-0 p-0">
        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Globe2 size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Identificación del país</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Código ISO y nombre que se mostrarán en clientes y cotizaciones.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Código ISO" disabled={isEdit} error={errors.code?.message} {...register('code')} />
            <Input label="Nombre" error={errors.name?.message} {...register('name')} />
          </div>
          {isEdit && <p className="mt-3 text-xs text-gaci-muted">El código ISO no se puede cambiar después de crear el país.</p>}
        </section>

        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <CircleDollarSign size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Moneda del país</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Selecciona la moneda que se asociará con este país.</p>
            </div>
          </div>
          <div className="max-w-xl">
            <Select label="Moneda" options={currencyOptions} error={errors.currency_id?.message} {...register('currency_id')} />
          </div>
        </section>

        {isEdit && (
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-6">
            <span>
              <span className="block text-sm font-semibold text-brand-black">País activo</span>
              <span className="mt-1 block text-xs text-gaci-muted">Los países inactivos no estarán disponibles al registrar clientes.</span>
            </span>
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
          </label>
        )}
      </fieldset>
    </AdminFormShell>
  )
}
