import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

export function Drawer({ isOpen, onClose, title, description, children, footer }: DrawerProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus()
    }
  }, [isOpen])

  if (!isOpen) return null

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
      return
    }

    if (event.key !== 'Tab') return
    const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    if (!focusable?.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        aria-label="Cerrar panel"
        className="absolute inset-0 h-full w-full cursor-default bg-brand-black/40 backdrop-blur-[2px] motion-safe:animate-[drawer-scrim-in_180ms_ease-out_both]"
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={handleKeyDown}
        className="absolute inset-y-0 right-0 flex h-[100dvh] w-full flex-col border-l border-gaci-border bg-white shadow-[-24px_0_64px_-32px_rgba(29,29,29,0.4)] motion-safe:animate-[drawer-panel-in_240ms_cubic-bezier(0.2,0.8,0.2,1)_both] sm:max-w-xl lg:max-w-2xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-gaci-border px-5 py-4 sm:px-7 sm:py-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-brand-black">{title}</h2>
            {description && <p className="mt-1 max-w-lg text-sm leading-5 text-gaci-muted">{description}</p>}
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Cerrar panel"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gaci-muted transition-colors hover:bg-gaci-background hover:text-brand-black focus-visible:outline-2 focus-visible:outline-brand-green-action"
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">
          {children}
        </div>
        {footer && <footer className="shrink-0 border-t border-gaci-border bg-white px-5 py-4 sm:px-7">{footer}</footer>}
      </aside>
    </div>
  )
}
