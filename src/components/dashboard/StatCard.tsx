import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
  accent?: 'green' | 'gray' | 'dark'
}

const ACCENTS = {
  green: 'bg-brand-green/60 text-brand-black',
  gray: 'bg-brand-gray/25 text-brand-black',
  dark: 'bg-brand-black text-white',
}

export function StatCard({ label, value, hint, icon: Icon, accent = 'green' }: StatCardProps) {
  return (
    <article className="group rounded-2xl border border-gaci-border bg-white p-4 shadow-[0_8px_28px_-24px_rgba(29,29,29,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-25px_rgba(29,29,29,0.4)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-gaci-muted sm:text-sm">{label}</p>
          <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-brand-black sm:text-[28px]">{value}</p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${ACCENTS[accent]}`}>
          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      {hint && <p className="mt-3 text-[11px] leading-4 text-gaci-muted">{hint}</p>}
    </article>
  )
}
