import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router'
import { ArrowRightLeft, Search } from 'lucide-react'
import { PageWrapper } from '../../components/layout/PageWrapper'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Spinner } from '../../components/ui/Spinner'
import { QuotationComparator } from '../../components/quotation/QuotationComparator'
import { quotationsService } from '../../services/quotations.service'

export function QuotationComparePage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const initialOpp = searchParams.get('opportunity_id') ?? ''
  const [inputValue, setInputValue] = useState(initialOpp)
  const opportunityId = searchParams.get('opportunity_id')

  const { data: quotations, isLoading, isFetched } = useQuery({
    queryKey: ['quotations-compare', opportunityId],
    queryFn: () => quotationsService.compareByOpportunity(Number(opportunityId)),
    enabled: Boolean(opportunityId),
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = inputValue.trim()
    if (trimmed) setSearchParams({ opportunity_id: trimmed })
  }

  return (
    <PageWrapper title="Comparativa por OPP">
      <div className="flex flex-col gap-5">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] sm:flex-row sm:items-end sm:p-5">
          <div className="flex-1 sm:max-w-sm">
            <Input
              label="Número de OPP"
              type="number"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
            />
          </div>
          <Button type="submit" className="gap-2"><Search size={16} aria-hidden="true" />Buscar</Button>
        </form>

      {isLoading && (
        <div className="flex justify-center rounded-2xl border border-gaci-border bg-white py-12">
          <Spinner />
        </div>
      )}

      {!opportunityId && !isLoading && (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-gaci-border bg-white/70 px-5 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-green/50 text-brand-black"><ArrowRightLeft size={20} aria-hidden="true" /></span>
          <p className="mt-3 text-sm font-semibold text-brand-black">Compara cotizaciones de una oportunidad</p>
          <p className="mt-1 max-w-md text-xs leading-5 text-gaci-muted">Ingresa un número de OPP para ver las opciones disponibles lado a lado.</p>
        </div>
      )}

      {isFetched && quotations && (
        <QuotationComparator quotations={quotations} onSelect={(q) => navigate(`/quotations/${q.id}`)} />
      )}
      </div>
    </PageWrapper>
  )
}
