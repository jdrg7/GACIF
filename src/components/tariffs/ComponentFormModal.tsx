import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Drawer } from '../ui/Drawer'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { ComponentValueFields } from './ComponentValueFields'
import { CalculationType, ServiceLevel } from '../../utils/constants'
import {
  tariffComponentValueSchema,
  type TariffComponentFormInput,
  type TariffComponentFormValues,
} from './tariff-component.schema'
import type { TariffComponent } from '../../types/tariff'

const SERVICE_LEVEL_OPTIONS = [
  { value: '', label: 'Ambos (Regular y Priority)' },
  { value: ServiceLevel.REGULAR, label: 'Solo Regular' },
  { value: ServiceLevel.PRIORITY, label: 'Solo Priority' },
]

interface ComponentFormModalProps {
  isOpen: boolean
  onClose: () => void
  component: TariffComponent | null
  showIsOptional: boolean
  /** Solo consolidador: nivel de servicio y bases candidatas de MAX_OF. */
  showConsolidatorFields?: boolean
  currencyOptions: { value: string; label: string }[]
  onSubmit: (values: TariffComponentFormValues) => void
  isSubmitting?: boolean
  error?: string | null
}

function toFormValues(component: TariffComponent | null): TariffComponentFormInput {
  if (!component) {
    return {
      calculation_type: CalculationType.FIXED,
      currency_id: '',
      name: '',
      fixed_amount: '',
      rate_per_unit: '',
      rate_percentage: '',
      minimum_amount: '',
      maximum_amount: '',
      basis_unit: '',
      sort_order: '',
      notes: '',
      tariff_ranges: [],
      calculation_metadata: undefined,
      basis_candidates: [],
      service_level: '',
      is_optional: false,
      is_tax: false,
    }
  }
  return {
    calculation_type: component.calculation_type,
    currency_id: component.currency_id,
    name: component.name,
    fixed_amount: component.fixed_amount ?? '',
    rate_per_unit: component.rate_per_unit ?? '',
    rate_percentage: component.rate_percentage ?? '',
    minimum_amount: component.minimum_amount ?? '',
    maximum_amount: component.maximum_amount ?? '',
    basis_unit: component.basis_unit ?? '',
    sort_order: component.sort_order,
    notes: component.notes ?? '',
    tariff_ranges: component.tariff_ranges ?? [],
    calculation_metadata: component.calculation_metadata ?? undefined,
    basis_candidates: (component.basis_candidates ?? []).map((candidate) => ({
      basis: candidate.basis,
      rate: candidate.rate,
      minimum: candidate.minimum ?? '',
    })),
    service_level: component.service_level ?? '',
    is_optional: component.is_optional ?? false,
    is_tax: component.is_tax ?? false,
  }
}

export function ComponentFormModal({
  isOpen,
  onClose,
  component,
  showIsOptional,
  showConsolidatorFields = false,
  currencyOptions,
  onSubmit,
  isSubmitting,
  error,
}: ComponentFormModalProps) {
  const {
    register,
    watch,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TariffComponentFormInput, unknown, TariffComponentFormValues>({
    resolver: zodResolver(tariffComponentValueSchema),
    values: isOpen ? toFormValues(component) : undefined,
  })

  if (!isOpen) return null

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={component ? 'Editar componente' : 'Nuevo componente'}
      description="Configura cómo se calcula y aplica esta línea de costo dentro de la tarifa."
      footer={(
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {error ? <p role="alert" className="text-sm text-gaci-danger">{error}</p> : <span />}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" form="tariff-component-editor-form" disabled={isSubmitting}>{isSubmitting ? 'Guardando...' : 'Guardar componente'}</Button>
          </div>
        </div>
      )}
    >
      <form id="tariff-component-editor-form" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
        <Input label="Nombre" error={errors.name?.message} {...register('name')} />
        <ComponentValueFields
          register={register}
          watch={watch}
          errors={errors}
          control={control}
          currencyOptions={currencyOptions}
          showBasisCandidates={showConsolidatorFields}
        />
        {showConsolidatorFields && (
          <Select
            label="Nivel de servicio"
            options={SERVICE_LEVEL_OPTIONS}
            error={errors.service_level?.message}
            {...register('service_level')}
          />
        )}
        <Input label="Orden (opcional)" type="number" error={errors.sort_order?.message} {...register('sort_order')} />
        <Input label="Notas (opcional)" error={errors.notes?.message} {...register('notes')} />
        {showIsOptional && (
          <>
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gaci-border px-3.5 py-3 transition-colors hover:bg-gaci-background/60">
              <span><span className="block text-xs font-semibold text-brand-black">Costo opcional</span><span className="mt-0.5 block text-[11px] leading-5 text-gaci-muted">Se puede excluir de una cotización cuando no aplique.</span></span>
              <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_optional')} />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-gaci-border px-3.5 py-3 transition-colors hover:bg-gaci-background/60">
              <span><span className="block text-xs font-semibold text-brand-black">Impuesto informativo</span><span className="mt-0.5 block text-[11px] leading-5 text-gaci-muted">Se muestra en el desglose y no se suma al costo total.</span></span>
              <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_tax')} />
            </label>
          </>
        )}

      </form>
    </Drawer>
  )
}
