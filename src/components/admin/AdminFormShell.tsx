import type { FormEvent, ReactNode } from 'react'
import { PageWrapper } from '../layout/PageWrapper'
import { Button } from '../ui/Button'

interface AdminFormShellProps {
  title: string
  onSubmit: (event: FormEvent) => void
  children: ReactNode
  serverError?: string | null
  isSubmitting?: boolean
  onCancel: () => void
  submitLabel?: string
  extraActions?: ReactNode
  formClassName?: string
}

export function AdminFormShell({
  title,
  onSubmit,
  children,
  serverError,
  isSubmitting,
  onCancel,
  submitLabel = 'Guardar',
  extraActions,
  formClassName = 'max-w-lg',
}: AdminFormShellProps) {
  return (
    <PageWrapper title={title}>
      <form onSubmit={onSubmit} className={`flex w-full flex-col gap-5 ${formClassName}`}>
        {children}

        {serverError && <p role="alert" className="rounded-xl bg-gaci-danger/10 px-4 py-3 text-sm text-gaci-danger">{serverError}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gaci-border pt-4">
          <div>{extraActions}</div>
          <div className="flex gap-2">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Guardando...' : submitLabel}
            </Button>
          </div>
        </div>
      </form>
    </PageWrapper>
  )
}
