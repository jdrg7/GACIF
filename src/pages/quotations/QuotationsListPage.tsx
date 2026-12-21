import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ArrowRight, FilePlus2, ListFilter } from 'lucide-react'
import { PageWrapper } from '../../components/layout/PageWrapper'
import { DataTable } from '../../components/shared/DataTable'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { usePagination } from '../../hooks/usePagination'
import { usePermissions } from '../../hooks/usePermissions'
import { quotationsService } from '../../services/quotations.service'
import { QuotationStatus, TRANSPORT_LABEL } from '../../utils/constants'
import { Permission } from '../../utils/permissions'
import { formatCurrency, formatDate } from '../../utils/formatters'
import type { Quotation } from '../../types/quotation'

const STATUS_OPTIONS = [
  { value: '', label: 'Todos los estados' },
  ...Object.values(QuotationStatus).map((status) => ({ value: status, label: status })),
]

export function QuotationsListPage() {
  const navigate = useNavigate()
  const { hasAnyPermission } = usePermissions()
  const { page, limit, setPage } = usePagination()
  const [status, setStatus] = useState<string>('')

  const { data, isLoading } = useQuery({
    queryKey: ['quotations', { page, limit, status }],
    queryFn: () => quotationsService.list({ page, limit, status: status || undefined }),
  })

  const canCreate = hasAnyPermission([Permission.QUOTATION_CREATE, Permission.QUOTATION_CREATE_DRAFT])

  return (
    <PageWrapper
      title="Cotizaciones"
      actions={canCreate && <Button onClick={() => navigate('/quotations/new')}><FilePlus2 size={16} className="mr-2" aria-hidden="true" />Nueva cotización</Button>}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gaci-border bg-white p-3 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:px-4">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-brand-black">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-green/50"><ListFilter size={17} aria-hidden="true" /></span>
          <span>Filtrar cotizaciones</span>
        </div>
        <div className="w-full sm:w-64">
          <Select
            aria-label="Filtrar por estado"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gaci-border bg-white p-2 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:p-3">
      <DataTable<Quotation>
        isLoading={isLoading}
        rows={data?.data ?? []}
        getRowKey={(row) => row.id}
        page={data?.meta.page ?? page}
        totalPages={data?.meta.totalPages ?? 1}
        onPageChange={setPage}
        emptyMessage="No hay cotizaciones"
        columns={[
          { header: 'Referencia', render: (row) => row.reference_number },
          { header: 'Estado', render: (row) => <Badge status={row.status} /> },
          {
            header: 'Transporte',
            render: (row) => (
              <span>
                {TRANSPORT_LABEL[row.transport_type]}
                {row.transport_type === 'AEREO' && row.service_level === 'PRIORITY' && (
                  <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">Priority</span>
                )}
                {!row.scenario_chosen && <span className="ml-1.5 rounded-full bg-gaci-background px-2 py-0.5 text-[10px] font-medium text-gaci-muted">Sugerido</span>}
              </span>
            ),
          },
          { header: 'Total', render: (row) => formatCurrency(Number(row.total_cost)) },
          { header: 'Creada', render: (row) => formatDate(row.created_at) },
          {
            header: '',
            render: (row) => (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-brand-green-action transition-colors hover:bg-brand-green/45 focus-visible:outline-2 focus-visible:outline-brand-green-action"
                onClick={() => navigate(`/quotations/${row.id}`)}
              >
                Ver <ArrowRight size={14} aria-hidden="true" />
              </button>
            ),
          },
        ]}
      />
      </div>
    </PageWrapper>
  )
}
