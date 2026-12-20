interface GaciLogoProps {
  className: string
}

/** Logo GACI transparente, preparado para superficies claras y oscuras. */
export function GaciLogo({ className }: GaciLogoProps) {
  return (
    <span className={`relative block shrink-0 overflow-hidden ${className}`}>
      <img
        src="/images/gaci-logo-transparent.png"
        alt="GACI"
        className="absolute inset-0 h-full w-full object-cover dark:brightness-0 dark:invert"
      />
    </span>
  )
}
