import { Controller, useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import axios from 'axios'
import { useState } from 'react'
import { PageWrapper } from '../../components/layout/PageWrapper'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { usePermissions } from '../../hooks/usePermissions'
import { clientsService } from '../../services/master-data/clients.service'
import { countriesService } from '../../services/master-data/countries.service'
import { consolidatorsService } from '../../services/master-data/consolidators.service'
import { customsAgentsService } from '../../services/master-data/customs-agents.service'
import { productsService } from '../../services/master-data/products.service'
import { palletsService } from '../../services/master-data/pallets.service'
import { quotationsService } from '../../services/quotations.service'
import { Permission } from '../../utils/permissions'
import { ServiceLevel } from '../../utils/constants'
import {
  createQuotationSchema,
  type CreateQuotationFormInput,
  type CreateQuotationFormValues,
} from './quotation.schema'
import type { CreateQuotationInput } from '../../types/quotation'

const LIST_ALL = { limit: 100 }

export function QuotationCreatePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const [serverError, setServerError] = useState<string | null>(null)

  const { data: clients } = useQuery({ queryKey: ['clients', LIST_ALL], queryFn: () => clientsService.list(LIST_ALL) })
  const { data: countries } = useQuery({
    queryKey: ['countries', LIST_ALL],
    queryFn: () => countriesService.list(LIST_ALL),
  })
  const { data: consolidators } = useQuery({
    queryKey: ['consolidators', LIST_ALL],
    queryFn: () => consolidatorsService.list(LIST_ALL),
  })
  const { data: customsAgents } = useQuery({
    queryKey: ['customs-agents', LIST_ALL],
    queryFn: () => customsAgentsService.list(LIST_ALL),
  })
  const { data: products } = useQuery({
    queryKey: ['products', LIST_ALL],
    queryFn: () => productsService.list(LIST_ALL),
  })
  const { data: pallets } = useQuery({ queryKey: ['pallets', LIST_ALL], queryFn: () => palletsService.list(LIST_ALL) })

  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateQuotationFormInput, unknown, CreateQuotationFormValues>({
    resolver: zodResolver(createQuotationSchema),
    defaultValues: {
      service_level: ServiceLevel.REGULAR,
      pallet_id: '',
      products: [{ product_id: '', quantity: 1, length_in: 0, width_in: 0, height_in: 0, weight_lb: 0, fob_unit_price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'products' })
  const watchedProducts = watch('products')

  const createMutation = useMutation({
    mutationFn: (input: CreateQuotationInput) => quotationsService.create(input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['quotations'] })
      navigate(`/quotations/${created.id}`, { replace: true })
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
        setServerError(error.response.data.error.message)
      } else {
        setServerError('No se pudo crear la cotización')
      }
    },
  })

  function onSubmit(values: CreateQuotationFormValues) {
    setServerError(null)
    const input: CreateQuotationInput = {
      client_id: values.client_id,
      country_id: values.country_id,
      service_level: values.service_level,
      consolidator_id: values.consolidator_id,
      customs_agent_id: values.customs_agent_id,
      products: values.products.map((p) => ({
        product_id: p.product_id,
        quantity: p.quantity,
        length_in: p.length_in,
        width_in: p.width_in,
        height_in: p.height_in,
        weight_lb: p.weight_lb,
        fob_unit_price: p.fob_unit_price,
      })),
      ...(values.pallet_id ? { pallet_id: values.pallet_id } : {}),
      ...(values.opportunity_id ? { opportunity_id: Number(values.opportunity_id) } : {}),
      ...(values.observations ? { observations: values.observations } : {}),
      ...(values.internal_notes ? { internal_notes: values.internal_notes } : {}),
    }
    createMutation.mutate(input)
  }

  const namedOptions = (items?: { id: string; name: string }[]) => [
    { value: '', label: 'Selecciona...' },
    ...(items ?? []).map((item) => ({ value: item.id, label: item.name })),
  ]

  if (!clients || !countries || !consolidators || !customsAgents || !products) {
    return (
      <PageWrapper title="Nueva cotización">
        <div className="flex justify-center py-12"><Spinner /></div>
      </PageWrapper>
    )
  }

  return (
    <PageWrapper title="Nueva cotización" contentClassName="max-w-5xl">
      <form onSubmit={handleSubmit(onSubmit)} className="mx-auto flex w-full max-w-5xl flex-col gap-5">
        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-brand-black">Información de la importación</h2>
            <p className="mt-1 text-xs leading-5 text-gaci-muted">Selecciona los participantes y el destino de esta cotización.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Controller
            control={control}
            name="client_id"
            render={({ field }) => (
              <Select
                label="Cliente"
                options={namedOptions(clients.data)}
                error={errors.client_id?.message}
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
            name="country_id"
            render={({ field }) => (
              <Select
                label="País"
                options={namedOptions(countries.data)}
                error={errors.country_id?.message}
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
            name="consolidator_id"
            render={({ field }) => (
              <Select
                label="Consolidador"
                options={namedOptions(consolidators.data)}
                error={errors.consolidator_id?.message}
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
            name="customs_agent_id"
            render={({ field }) => (
              <Select
                label="Agente aduanero"
                options={namedOptions(customsAgents.data)}
                error={errors.customs_agent_id?.message}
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
            name="pallet_id"
            render={({ field }) => (
              <Select
                label="Pallet (opcional)"
                options={namedOptions(pallets?.data)}
                name={field.name}
                value={field.value ?? ''}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
          {hasPermission(Permission.QUOTATION_VIEW_OPP) && (
            <Input label="OPP (opcional)" type="number" {...register('opportunity_id')} />
          )}
          </div>
        </section>

        <section className="flex flex-col gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Productos del pedido</h2>
              <p className="mt-1 text-xs text-gaci-muted">Ingresa las dimensiones y el peso indicados por el proveedor.</p>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => append({ product_id: '', quantity: 1, length_in: 0, width_in: 0, height_in: 0, weight_lb: 0, fob_unit_price: 0 })}
            >
              Agregar producto
            </Button>
          </div>
          {errors.products?.root && <p className="text-sm text-red-600">{errors.products.root.message}</p>}
          <p className="rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">
            Las medidas se ingresan por unidad en pulgadas y el peso por unidad en libras. GACI calcula el CFT y convierte el peso a kg para estimar la cotización.
          </p>

          {fields.map((field, index) => (
            <article key={field.id} className="rounded-2xl border border-gaci-border bg-gaci-background/45 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-gaci-muted">Producto {index + 1}</h3>
                <Button type="button" variant="danger" className="min-h-8 px-3 py-1 text-xs" disabled={fields.length <= 1} onClick={() => remove(index)}>
                  Quitar
                </Button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Controller
                control={control}
                name={`products.${index}.product_id`}
                render={({ field }) => (
                  <Select
                    label="Producto"
                    options={namedOptions(products.data)}
                    error={errors.products?.[index]?.product_id?.message}
                    name={field.name}
                    value={field.value}
                    onChange={(event) => field.onChange(event.target.value)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  />
                )}
              />
              <Input label="Largo (in)" type="number" step="0.01" error={errors.products?.[index]?.length_in?.message} {...register(`products.${index}.length_in`)} />
              <Input label="Ancho (in)" type="number" step="0.01" error={errors.products?.[index]?.width_in?.message} {...register(`products.${index}.width_in`)} />
              <Input label="Alto (in)" type="number" step="0.01" error={errors.products?.[index]?.height_in?.message} {...register(`products.${index}.height_in`)} />
              <Input label="Peso (lb)" type="number" step="0.01" error={errors.products?.[index]?.weight_lb?.message} {...register(`products.${index}.weight_lb`)} />
              <Input
                label="Volumen calculado (CFT)"
                readOnly
                value={(() => {
                  const item = watchedProducts?.[index]
                  const volume = (Number(item?.length_in) * Number(item?.width_in) * Number(item?.height_in) * Number(item?.quantity || 0)) / 1728
                  return Number.isFinite(volume) && volume > 0 ? volume.toFixed(4) : '—'
                })()}
              />
              <Input
                label="Peso calculado (kg)"
                readOnly
                value={(() => {
                  const item = watchedProducts?.[index]
                  const weight = (Number(item?.weight_lb) * Number(item?.quantity || 0)) / 2.2046
                  return Number.isFinite(weight) && weight > 0 ? weight.toFixed(3) : '—'
                })()}
              />
              <Input
                label="Cantidad"
                type="number"
                error={errors.products?.[index]?.quantity?.message}
                {...register(`products.${index}.quantity`)}
              />
              <Input
                label="FOB unitario"
                type="number"
                step="0.01"
                error={errors.products?.[index]?.fob_unit_price?.message}
                {...register(`products.${index}.fob_unit_price`)}
              />
              </div>
            </article>
          ))}
        </section>

        <p className="rounded-2xl border border-gaci-info/15 bg-gaci-info/5 px-4 py-3 text-sm leading-6 text-gaci-info">
          GACI calculará las modalidades aérea y marítima que tengan tarifa vigente. Al crear la cotización podrás comparar los resultados y elegir con cuál continuar.
        </p>

        <section className="grid gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:grid-cols-2 sm:p-6">
          <Controller
            control={control}
            name="service_level"
            render={({ field }) => (
              <Select
                label="Nivel de servicio aéreo"
                options={[
                  { value: ServiceLevel.REGULAR, label: 'Regular' },
                  { value: ServiceLevel.PRIORITY, label: 'Priority (envío prioritario)' },
                ]}
                error={errors.service_level?.message}
                name={field.name}
                value={field.value}
                onChange={(event) => field.onChange(event.target.value)}
                onBlur={field.onBlur}
                ref={field.ref}
              />
            )}
          />
        </section>

        <section className="grid gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:grid-cols-2 sm:p-6">
          <Input label="Observaciones (visibles para el cliente)" {...register('observations')} />
          <Input label="Notas internas" {...register('internal_notes')} />
        </section>

        {serverError && <p role="alert" className="rounded-xl bg-gaci-danger/10 px-4 py-3 text-sm text-gaci-danger">{serverError}</p>}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/quotations')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting || createMutation.isPending}>
            {createMutation.isPending ? 'Creando...' : 'Crear cotización'}
          </Button>
        </div>
      </form>
    </PageWrapper>
  )
}
