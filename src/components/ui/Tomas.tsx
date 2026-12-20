type TomasSize = 'sm' | 'md' | 'lg' | 'hero'

interface TomasProps {
  size?: TomasSize
  className?: string
  alt?: string
}

const sizeClasses: Record<TomasSize, string> = {
  sm: 'h-20',
  md: 'h-32',
  lg: 'h-48',
  hero: 'h-[min(62vh,560px)] max-h-[560px]',
}

/** Ilustración de Tomás para bienvenida, ayuda contextual y estados vacíos. */
export function Tomas({ size = 'md', className = '', alt = 'Tomás, asistente de GACI' }: TomasProps) {
  return (
    <img
      src="/images/Tomas.png"
      alt={alt}
      className={`w-auto object-contain ${sizeClasses[size]} ${className}`.trim()}
      loading="lazy"
      decoding="async"
    />
  )
}
