import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import axios from 'axios'
import { ArrowLeftRight, CalendarClock, CircleDollarSign } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { Input } from '../../../components/ui/Input'
import { Select } from '../../../components/ui/Select'
import { exchangeRatesService } from '../../../services/master-data/exchange-rates.service'
import { currenciesService } from '../../../services/master-data/currencies.service'
import { exchangeRateSchema, type ExchangeRateFormInput, type ExchangeRateFormValues } from './exchange-rate.schema'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error) {
    const apiError = error.response.data.error as { message?: string; details?: Array<{ field?: string; message?: string }> }
    const message = apiError.message ?? fallback
    const details = apiError.details?.filter((detail) => detail.message).map((detail) =>
      detail.field ? `${detail.field}: ${detail.message}` : detail.message,
    )
    if (details?.length) return `${message} — ${details.join('; ')}`
    return message
  }
  return fallback
}

export function ExchangeRateFormPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState<string | null>(null)

  const { data: currencies } = useQuery({ queryKey: ['currencies'], queryFn: () => currenciesService.list() })
  const currencyOptions = [
    { value: '', label: 'Selecciona...' },
    ...(currencies ?? []).map((c) => ({ value: c.code, label: `${c.code} — ${c.name}` })),
  ]

  const { control, register, handleSubmit, formState: { errors } } = useForm<ExchangeRateFormInput, unknown, ExchangeRateFormValues>({
    resolver: zodResolver(exchangeRateSchema),
    defaultValues: { from: '', to: '', source: 'MANUAL', date: new Date().toISOString().slice(0, 10) },
  })

  const saveMutation = useMutation({
    mutationFn: (values: ExchangeRateFormValues) => exchangeRatesService.create(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exchange-rates'] })
      navigate('/admin/exchange-rates')
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  return (
    <AdminFormShell
      title="Nuevo tipo de cambio"
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/exchange-rates')}
      formClassName="max-w-4xl"
    >
      <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
            <ArrowLeftRight size={19} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-brand-black">Monedas de conversión</h2>
            <p className="mt-1 text-xs leading-5 text-gaci-muted">Indica la moneda que se convierte y la moneda que se recibe.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            control={control}
            name="from"
            render={({ field }) => (
              <Select
                label="Moneda de origen"
                options={currencyOptions}
                error={errors.from?.message}
                name={field.name}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
          <Controller
            control={control}
            name="to"
            render={({ field }) => (
              <Select
                label="Moneda de destino"
                options={currencyOptions}
                error={errors.to?.message}
                name={field.name}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
            <CircleDollarSign size={19} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-brand-black">Tasa y vigencia</h2>
            <p className="mt-1 text-xs leading-5 text-gaci-muted">Define el valor de conversión y la fecha desde la que se registra.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Tasa de cambio" type="number" min="0" step="0.000001" error={errors.rate?.message} {...register('rate')} />
          <Input label="Fecha efectiva" type="date" error={errors.date?.message} {...register('date')} />
          <Controller
            control={control}
            name="source"
            render={({ field }) => (
              <Select
                label="Origen de la tasa"
                options={[
                  { value: 'MANUAL', label: 'Ingresada manualmente' },
                  { value: 'EXTERNAL', label: 'Otra fuente externa' },
                ]}
                name={field.name}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
        </div>
        <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">
          <CalendarClock size={15} className="shrink-0" aria-hidden="true" />
          GACI registra quién ingresó la tasa y su origen. Las tasas del BCH se sincronizan automáticamente.
        </p>
      </section>
    </AdminFormShell>
  )
}
