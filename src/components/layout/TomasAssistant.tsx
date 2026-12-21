import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Tomas } from '../ui/Tomas'
import { TomasHelpChat } from '../../features/help/components/TomasHelpChat'

/** Punto de integración del asistente flotante dentro del layout autenticado. */
export function TomasAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLaunching, setIsLaunching] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [isOpen])

  function handleAssistantClick() {
    if (isOpen) {
      setIsOpen(false)
      return
    }
    if (isLaunching) return
    setIsLaunching(true)
    window.setTimeout(() => {
      setIsLaunching(false)
      setIsOpen(true)
    }, 420)
  }

  return (
    <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5 sm:gap-3">
      {isOpen && <TomasHelpChat onClose={() => setIsOpen(false)} />}

      <button
        type="button"
        onClick={handleAssistantClick}
        className={isOpen
          ? 'group relative inline-flex h-12 w-12 items-center justify-center rounded-full border border-gaci-border bg-white text-brand-black shadow-[0_8px_24px_-8px_rgba(29,29,29,0.3)] transition hover:-translate-y-0.5 hover:bg-gaci-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-green-action'
          : `group relative flex h-24 w-[72px] items-end justify-center bg-transparent transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green-action sm:h-32 sm:w-24 ${isLaunching ? 'tomas-launch-animation' : ''}`}
        aria-expanded={isOpen}
        aria-controls="tomas-assistant-panel"
        aria-label={isOpen ? 'Cerrar chat de ayuda de Tomás' : 'Abrir chat de ayuda de Tomás'}
      >
        {isOpen ? (
          <X size={24} className="text-brand-black" aria-hidden="true" />
        ) : (
          <>
            <span className="invisible absolute bottom-full left-1/2 z-20 mb-2 -translate-x-1/2 translate-y-1 scale-95 rounded-2xl border border-brand-green-action/20 bg-white px-3 py-2 text-[11px] font-semibold leading-4 text-brand-black opacity-0 shadow-[0_8px_24px_-14px_rgba(29,29,29,0.45)] transition duration-200 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 group-hover:opacity-100 group-hover:shadow-md group-focus-visible:visible group-focus-visible:translate-y-0 group-focus-visible:scale-100 group-focus-visible:opacity-100">
              Hola, ¿necesitas ayuda?
            </span>
            <span className="absolute right-2 top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-green-action shadow-sm sm:right-3" aria-hidden="true" />
            <Tomas size="md" alt="" className="relative z-0 !h-20 max-w-none drop-shadow-[0_10px_12px_rgba(29,29,29,0.18)] transition-transform duration-200 group-hover:scale-[1.03] sm:!h-28" />
          </>
        )}
      </button>
    </div>
  )
}
