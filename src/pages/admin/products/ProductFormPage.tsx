import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router'
import axios from 'axios'
import { Barcode, Package, Ruler } from 'lucide-react'
import { AdminFormShell } from '../../../components/admin/AdminFormShell'
import { PageWrapper } from '../../../components/layout/PageWrapper'
import { FieldRenderer, type AdminFieldConfig } from '../../../components/admin/FieldRenderer'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/shared/ConfirmDialog'
import { Spinner } from '../../../components/ui/Spinner'
import { usePermissions } from '../../../hooks/usePermissions'
import { productsService } from '../../../services/master-data/products.service'
import { suppliersService } from '../../../services/master-data/suppliers.service'
import { cleanPayload } from '../../../utils/clean-payload'
import { Permission } from '../../../utils/permissions'
import { productSchema, type ProductFormInput, type ProductFormValues } from './product.schema'

function extractErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error) && error.response?.data?.error?.message) return error.response.data.error.message
  return fallback
}

export function ProductFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasPermission } = usePermissions()
  const canEdit = hasPermission(Permission.MASTER_DATA_EDIT)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isDeleteOpen, setDeleteOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['products', id],
    queryFn: () => productsService.getById(id!),
    enabled: isEdit,
  })
  const { data: suppliers } = useQuery({ queryKey: ['suppliers', { limit: 100 }], queryFn: () => suppliersService.list({ limit: 100 }) })

  const IDENTIFICATION_FIELDS: AdminFieldConfig<ProductFormInput>[] = [
    { name: 'name', label: 'Nombre del producto', type: 'text' },
    { name: 'sku', label: 'SKU (opcional)', type: 'text' },
    {
      name: 'supplier_id',
      label: 'Proveedor (opcional)',
      type: 'select',
      options: [{ value: '', label: 'Sin proveedor' }, ...(suppliers?.data ?? []).map((s) => ({ value: s.id, label: s.name }))],
    },
    { name: 'description', label: 'Descripción (opcional)', type: 'textarea' },
  ]

  const MEASUREMENT_FIELDS: AdminFieldConfig<ProductFormInput>[] = [
    { name: 'weight_kg', label: 'Peso (KG)', type: 'number', step: '0.001' },
    { name: 'volume_cft', label: 'Volumen (CFT)', type: 'number', step: '0.001' },
  ]

  const CUSTOMS_FIELDS: AdminFieldConfig<ProductFormInput>[] = [
    { name: 'customs_code', label: 'Código arancelario', type: 'text' },
  ]

  const { register, handleSubmit, formState: { errors } } = useForm<ProductFormInput, unknown, ProductFormValues>({
    resolver: zodResolver(productSchema),
    values: data
      ? {
          name: data.name,
          description: data.description ?? '',
          sku: data.sku ?? '',
          supplier_id: data.supplier_id ?? '',
          weight_kg: data.weight_kg,
          volume_cft: data.volume_cft,
          customs_code: data.customs_code ?? '',
          is_active: data.is_active,
        }
      : { name: '', description: '', sku: '', supplier_id: '', weight_kg: 0, volume_cft: 0, customs_code: '', is_active: true },
  })

  const saveMutation = useMutation({
    mutationFn: (values: ProductFormValues) => {
      const payload = cleanPayload(values)
      return isEdit ? productsService.update(id!, payload) : productsService.create(payload as never)
    },
    onSuccess: (saved) => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate(`/admin/products/${saved.id}`, { replace: true })
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo guardar')),
  })

  const deleteMutation = useMutation({
    mutationFn: () => productsService.remove(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      navigate('/admin/products')
    },
    onError: (error) => setServerError(extractErrorMessage(error, 'No se pudo eliminar')),
  })

  if (isEdit && isLoading) {
    return (
      <PageWrapper title="Producto">
        <div className="flex justify-center py-12"><Spinner /></div>
      </PageWrapper>
    )
  }

  return (
    <AdminFormShell
      title={isEdit ? data?.name ?? 'Producto' : 'Nuevo producto'}
      onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
      serverError={serverError}
      isSubmitting={saveMutation.isPending}
      onCancel={() => navigate('/admin/products')}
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
              <Package size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Identificación del producto</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Información básica para encontrar y reconocer el artículo en el catálogo.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRenderer fields={IDENTIFICATION_FIELDS} register={register} errors={errors} />
          </div>
        </section>

        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-green/55 text-brand-black">
              <Ruler size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Peso y volumen de referencia</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Valores generales guardados en el catálogo del producto.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldRenderer fields={MEASUREMENT_FIELDS} register={register} errors={errors} />
          </div>
          <p className="mt-4 rounded-xl bg-brand-green/35 px-3.5 py-3 text-xs leading-5 text-brand-black/80">
            En cada cotización puedes ingresar las dimensiones y el peso específicos que te proporcione el proveedor.
          </p>
        </section>

        <section className="rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gray/25 text-brand-black">
              <Barcode size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-brand-black">Información aduanera</h2>
              <p className="mt-1 text-xs leading-5 text-gaci-muted">Código arancelario usado como referencia para identificar la mercancía.</p>
            </div>
          </div>
          <div className="max-w-xl">
            <FieldRenderer fields={CUSTOMS_FIELDS} register={register} errors={errors} />
          </div>
        </section>

        {isEdit && (
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.4)] sm:px-6">
            <span>
              <span className="block text-sm font-semibold text-brand-black">Producto activo</span>
              <span className="mt-1 block text-xs text-gaci-muted">Los productos inactivos no estarán disponibles para selección.</span>
            </span>
            <input type="checkbox" className="h-5 w-5 shrink-0 accent-brand-green-action" {...register('is_active')} />
          </label>
        )}
      </fieldset>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Eliminar producto"
        message="¿Confirmas eliminar este producto?"
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          setDeleteOpen(false)
          deleteMutation.mutate()
        }}
      />
    </AdminFormShell>
  )
}
