import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link, useLocation } from 'react-router'

interface PageWrapperProps {
  title: string
  actions?: ReactNode
  contentClassName?: string
  children: ReactNode
}

function getParentPath(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)

  if (segments[0] === 'quotations' && segments.length > 1) return '/quotations'

  if (segments[0] === 'admin') {
    if (segments[1] === 'products' || segments[1] === 'suppliers') {
      return segments.length > 2 ? `/${segments.slice(0, 2).join('/')}` : null
    }
    if (segments.length === 2) return '/settings'
    if (segments[1] === 'tariffs' && segments.length === 3) return '/settings'
    return `/${segments.slice(0, -1).join('/')}`
  }

  return null
}

export function PageWrapper({ title, actions, contentClassName = '', children }: PageWrapperProps) {
  const { pathname } = useLocation()
  const parentPath = getParentPath(pathname)

  return (
    <div className="p-6">
      <div className={`mx-auto flex w-full flex-col gap-5 ${contentClassName}`}>
        <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-gaci-border/80 pb-4">
          <div className="flex min-w-0 flex-col items-start gap-1.5">
            {parentPath && (
            <Link
              to={parentPath}
              className="inline-flex h-7 items-center gap-1 rounded-lg pr-2 text-xs font-semibold text-gaci-muted transition-colors hover:text-brand-green-action focus-visible:outline-2 focus-visible:outline-brand-green-action"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Regresar
            </Link>
            )}
            <h1 className="truncate text-2xl font-semibold tracking-tight text-brand-black sm:text-[28px]">{title}</h1>
            <span className="mt-1 h-1.5 w-10 rounded-full bg-brand-green shadow-[0_0_0_1px_rgba(49,92,54,0.14)]" aria-hidden="true" />
          </div>
          {actions && <div className="flex shrink-0 items-center">{actions}</div>}
        </header>
        {children}
      </div>
    </div>
  )
}
