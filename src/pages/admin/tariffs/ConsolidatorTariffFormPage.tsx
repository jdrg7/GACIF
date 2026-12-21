import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { FieldRenderer, type AdminFieldConfig } from '../../../components/admin/FieldRenderer'
import { Spinner } from '../../../components/ui/Spinner'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog'
import { TariffComponentsTable } from '../../../components/tariffs/TariffComponentsTable'
import { ComponentFormModal } from '../../../components/tariffs/ComponentFormModal'
import { usePermissions } from '../../../hooks/usePermissions'
import { consolidatorTariffsService } from '../../../services/tariffs/consolidator-tariffs.service'
import { consolidatorsService } from '../../../services/master-data/consolidators.service'
import { countriesService } from '../../../services/master-data/countries.service'
import { currenciesService } from '../../../services/master-data/currencies.service'
import { Permission } from '../../../utils/permissions'
import { CalculationType, TransportType, TRANSPORT_LABEL } from '../../../utils/constants'
import { consolidatorTariffHeaderSchema, type ConsolidatorTariffHeaderFormValues } from './consolidator-tariff.schema'
import type { TariffComponentFormValues } from '../../../components/tariffs/tariff-component.schema'
import type { TariffComponent } from '../../../types/tariff'
import { CalendarDays, CircleCheck, Plane, Ruler, Ship, Truck } from 'lucide-react'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

export function ConsolidatorTariffFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(Permission.TARIFF_EDIT)
  const [serverError, setServerError] = useState<string | null>(null)
  const [componentModal, setComponentModal] = useState<{ open: boolean; component: TariffComponent | null }>({
    open: false,
    component: null,
  })
  const [componentError, setComponentError] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TariffComponent | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['consolidator-tariffs', id],
    queryFn: () => consolidatorTariffsService.getById(id!),
    enabled: isEdit,
  })
  const { data: consolidators } = useQuery({ queryKey: ['consolidators', { limit: 100 }], queryFn: () => consolidatorsService.list({ limit: 100 }) })
  const { data: countries } = useQuery({ queryKey: ['countries', { limit: 100 }], queryFn: () => countriesService.list({ limit: 100 }) })
  const { data: currencies } = useQuery({ queryKey: ['currencies'], queryFn: () => currenciesService.list() })
  const currencyOptions = (currencies ?? []).map((c) => ({ value: c.id, label: `${c.code} — ${c.name}` }))
  const consolidatorName = consolidators?.data.find((item) => item.id === data?.consolidator_id)?.name ?? '—'
  const countryName = countries?.data.find((item) => item.id === data?.country_id)?.name ?? '—'

  const FIELDS: AdminFieldConfig<ConsolidatorTariffHeaderFormValues>[] = [
    {
      name: 'consolidator_id',
      label: 'Consolidador',
      type: 'select',
      options: [{ value: '', label: 'Selecciona...' }, ...(consolidators?.data ?? []).map((c) => ({ value: c.id, label: c.name }))],
    },
    {
      name: 'country_id',
      label: 'País',
      type: 'select',
      options: [{ value: '', label: 'Selecciona...' }, ...(countries?.data ?? []).map((c) => ({ value: c.id, label: c.name }))],
    },
    {
      name: 'transport_type',
      label: 'Transporte',
      type: 'select',
      options: [
        { value: TransportType.AEREO, label: 'Aéreo' },
        { value: TransportType.MARITIMO, label: 'Marítimo' },
      ],
    },
    { name: 'name', label: 'Nombre de la tarifa', type: 'text' },
    { name: 'valid_from', label: 'Vigente desde', type: 'date' },
    { name: 'valid_until', label: 'Vigente hasta (opcional)', type: 'date' },
    { name: 'volumetric_divisor', label: 'Divisor volumétrico', type: 'number', step: '0.0001' },
    { name: 'notes', label: 'Notas', type: 'textarea' },
  ]

  const { register, handleSubmit, formState: { errors } } = useForm<ConsolidatorTariffHeaderFormValues>({
    resolver: zodResolver(consolidatorTariffHeaderSchema),
    values: data
      ? {
          consolidator_id: data.consolidator_id,
          country_id: data.country_id,
          transport_type: data.transport_type,
          name: data.name,
          valid_from: data.valid_from.slice(0, 10),
          valid_until: data.valid_until ? data.valid_until.slice(0, 10) : '',
          volumetric_divisor: String(Number(data.volumetric_divisor)),
          notes: data.notes ?? '',
          is_active: data.is_active,
        }
      : {
          consolidator_id: '',
          country_id: '',
          transport_type: TransportType.AEREO,
          name: '',
          valid_from: new Date().toISOString().slice(0, 10),
          valid_until: '',
          volumetric_divisor: '166',
          notes: '',
          is_active: true,
        },
  })

  const saveMutation = useMutation({
    mutationFn: (values: ConsolidatorTariffHeaderFormValues) =>
      isEdit
        ? consolidatorTariffsService.update(id!, {
            name: values.name,
            valid_until: values.valid_until || undefined,
            volumetric_divisor: Number(values.volumetric_divisor),
            notes: values.notes || undefined,
            is_active: values.is_active,
          })
        : consolidatorTariffsService.create({
            consolidator_id: values.consolidator_id,
            country_id: values.country_id,
            transport_type: values.transport_type,
            name: values.name,
            valid_from: values.valid_from,
            valid_until: values.valid_until || undefined,
            volumetric_divisor: Number(values.volumetric_divisor),
            notes: values.notes || undefined,
          }),
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['consolidator-tariffs'] })
      navigate(`/admin/tariffs/consolidator/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  const componentMutation = useMutation({
    mutationFn: (values: TariffComponentFormValues) => {
      const payload = {
        calculation_type: values.calculation_type,
        currency_id: values.currency_id,
        name: values.name,
        ...(values.fixed_amount !== '' && values.fixed_amount !== undefined ? { fixed_amount: values.fixed_amount } : {}),
        ...(values.rate_per_unit !== '' && values.rate_per_unit !== undefined ? { rate_per_unit: values.rate_per_unit } : {}),
        ...(values.rate_percentage !== '' && values.rate_percentage !== undefined ? { rate_percentage: values.rate_percentage } : {}),
        ...(values.minimum_amount !== '' && values.minimum_amount !== undefined ? { minimum_amount: values.minimum_amount } : {}),
        ...(values.maximum_amount !== '' && values.maximum_amount !== undefined ? { maximum_amount: values.maximum_amount } : {}),
        ...(values.basis_unit !== '' && values.basis_unit !== undefined ? { basis_unit: values.basis_unit } : {}),
        ...(values.sort_order !== '' && values.sort_order !== undefined ? { sort_order: values.sort_order } : {}),
        ...(values.notes ? { notes: values.notes } : {}),
        ...(values.service_level !== '' && values.service_level !== undefined
          ? { service_level: values.service_level }
          : {}),
        ...(values.calculation_type === CalculationType.MAX_OF &&
        values.basis_candidates &&
        values.basis_candidates.length > 0
          ? {
              basis_candidates: values.basis_candidates.map((c) => ({
                basis: c.basis,
                rate: c.rate,
                ...(c.minimum !== '' && c.minimum !== undefined ? { minimum: c.minimum } : {}),
              })),
            }
          : {}),
        ...(values.tariff_ranges && values.tariff_ranges.length > 0
          ? {
              tariff_ranges: values.tariff_ranges.map((r) => ({
                from: r.from,
                ...(r.to !== '' && r.to !== undefined ? { to: r.to } : { to: null }),
                type: r.type,
                ...(r.amount !== '' && r.amount !== undefined ? { amount: r.amount } : {}),
                ...(r.rate !== '' && r.rate !== undefined ? { rate: r.rate } : {}),
                ...(r.base !== '' && r.base !== undefined ? { base: r.base } : {}),
                ...(r.base_from !== '' && r.base_from !== undefined ? { base_from: r.base_from } : {}),
                ...(r.block_size !== '' && r.block_size !== undefined ? { block_size: r.block_size } : {}),
                ...(r.min !== '' && r.min !== undefined ? { min: r.min } : {}),
              })),
            }
          : {}),
      }
      return componentModal.component
        ? consolidatorTariffsService.updateComponent(id!, componentModal.component.id, payload)
        : consolidatorTariffsService.addComponent(id!, payload)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consolidator-tariffs', id] })
      setComponentModal({ open: false, component: null })
      setComponentError(null)
    },
    onError: (error) => setComponentError(extractErrorMessage(error, 'No se pudo guardar el componente')),
  })

  const deleteComponentMutation = useMutation({
    mutationFn: (componentId: string) => consolidatorTariffsService.removeComponent(id!, componentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['consolidator-tariffs', id] })
      setDeleteTarget(null)
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo eliminar el componente')),
  })

  if (isEdit && isLoading) {
    return (
      <PageWrapper title="Tarifa de consolidador"><div className="flex justify-center py-12"><Spinner /></div></PageWrapper>
    )
  }

  const identityFields = isEdit ? [FIELDS[3]!] : [FIELDS[0]!, FIELDS[1]!, FIELDS[2]!, FIELDS[3]!]
  const validityFields = isEdit ? [FIELDS[5]!] : [FIELDS[4]!, FIELDS[5]!]

  return (
    <PageWrapper title={isEdit ? data?.name ?? 'Tarifa de consolidador' : 'Nueva tarifa de consolidador'}>
      <div className="flex max-w-5xl flex-col gap-4">
        {isEdit && data && (
          <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
                  <Truck size={19} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-brand-black">{consolidatorName}</p>
                  <p className="mt-0.5 text-xs text-gaci-muted">{countryName} · tarifa de transporte internacional</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-gaci-background px-2.5 py-1.5 text-xs font-semibold text-brand-black">
                  {data.transport_type === TransportType.AEREO ? <Plane size={14} aria-hidden="true" /> : <Ship size={14} aria-hidden="true" />}
                  {TRANSPORT_LABEL[data.transport_type]}
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${data.is_active ? 'bg-brand-green/60 text-brand-green-action' : 'bg-gaci-background text-gaci-muted'}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${data.is_active ? 'bg-brand-green-action' : 'bg-brand-gray'}`} aria-hidden="true" />
                  {data.is_active ? 'Activa' : 'Inactiva'}
                </span>
              </div>
            </div>
          </section>
        )}

        <form onSubmit={handleSubmit((values) => saveMutation.mutate(values))} className="flex flex-col gap-4">
          <fieldset disabled={!canEdit} className="flex flex-col gap-4 border-0 p-0">
            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><Truck size={19} strokeWidth={1.8} aria-hidden="true" /></span>
                <div><h2 className="text-sm font-semibold text-brand-black">Datos de la tarifa</h2><p className="mt-1 text-xs leading-5 text-gaci-muted">Define el proveedor, destino, modalidad y nombre para identificar esta tarifa.</p></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2"><FieldRenderer fields={identityFields} register={register} errors={errors} /></div>
              {isEdit && <p className="mt-4 rounded-xl bg-gaci-background px-3.5 py-3 text-xs leading-5 text-gaci-muted">El consolidador, país, modalidad y fecha de inicio se fijan al crear la tarifa.</p>}
            </section>

            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><CalendarDays size={19} strokeWidth={1.8} aria-hidden="true" /></span>
                <div><h2 className="text-sm font-semibold text-brand-black">Vigencia</h2><p className="mt-1 text-xs leading-5 text-gaci-muted">Indica cuándo se utiliza esta tarifa al preparar una cotización.</p></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FieldRenderer fields={validityFields} register={register} errors={errors} />
                {isEdit && (
                  <label className="flex min-h-11 items-center justify-between gap-4 rounded-xl border border-gaci-border px-3.5 py-2.5">
                    <span><span className="block text-xs font-semibold text-brand-black">Tarifa activa</span><span className="mt-0.5 block text-[11px] text-gaci-muted">Las tarifas inactivas no se aplican a nuevas cotizaciones.</span></span>
                    <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
                  </label>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><Ruler size={19} strokeWidth={1.8} aria-hidden="true" /></span>
                <div><h2 className="text-sm font-semibold text-brand-black">Cálculo volumétrico</h2><p className="mt-1 text-xs leading-5 text-gaci-muted">Parámetro usado para convertir volumen de carga en peso volumétrico.</p></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2"><FieldRenderer fields={[FIELDS[6]!]} register={register} errors={errors} /></div>
              <p className="mt-4 rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">El peso volumétrico se obtiene dividiendo las pulgadas cúbicas entre este valor. Para PFI, el divisor usual es 166 in³/lb.</p>
            </section>

            <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black"><CircleCheck size={19} strokeWidth={1.8} aria-hidden="true" /></span>
                <div><h2 className="text-sm font-semibold text-brand-black">Notas internas</h2><p className="mt-1 text-xs leading-5 text-gaci-muted">Agrega una referencia para el equipo sobre el uso o condiciones de la tarifa.</p></div>
              </div>
              <FieldRenderer fields={[FIELDS[7]!]} register={register} errors={errors} />
            </section>
          </fieldset>

          {serverError && <p role="alert" className="rounded-xl bg-gaci-danger/10 px-4 py-3 text-sm text-gaci-danger">{serverError}</p>}
          {canEdit && (
            <div className="flex justify-end gap-2 border-t border-gaci-border pt-4">
              <Button type="button" variant="secondary" onClick={() => navigate('/admin/tariffs/consolidator')}>Cancelar</Button>
              <Button type="submit" disabled={saveMutation.isPending}>{saveMutation.isPending ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear tarifa'}</Button>
            </div>
          )}
        </form>

        {isEdit && data && (
          <TariffComponentsTable
            components={data.components ?? []}
            canEdit={canEdit}
            onAdd={() => setComponentModal({ open: true, component: null })}
            onEdit={(component) => setComponentModal({ open: true, component })}
            onDelete={(component) => setDeleteTarget(component)}
          />
        )}

        {isEdit && data && (
          <>
            <ComponentFormModal
              key={componentModal.open ? (componentModal.component?.id ?? 'new') : 'closed'}
              isOpen={componentModal.open}
              onClose={() => setComponentModal({ open: false, component: null })}
              component={componentModal.component}
              showIsOptional={false}
              showConsolidatorFields
              currencyOptions={currencyOptions}
              isSubmitting={componentMutation.isPending}
              error={componentError}
              onSubmit={(values) => componentMutation.mutate(values)}
            />

            <ConfirmDialog
              isOpen={Boolean(deleteTarget)}
              title="Eliminar componente"
              message={`¿Confirmas eliminar "${deleteTarget?.name}"?`}
              onCancel={() => setDeleteTarget(null)}
              onConfirm={() => deleteTarget && deleteComponentMutation.mutate(deleteTarget.id)}
            />
          </>
        )}
      </div>
    </PageWrapper>
  )
}
