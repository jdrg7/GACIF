import type { ReactNode } from 'react'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: ReactNode
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-black/45 p-4 backdrop-blur-[3px]" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-3xl border border-gaci-border bg-white p-5 shadow-[0_24px_80px_-24px_rgba(29,29,29,0.45)] sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        {title && <h2 className="mb-5 text-lg font-semibold text-brand-black">{title}</h2>}
        {children}
      </div>
    </div>
  )
}
