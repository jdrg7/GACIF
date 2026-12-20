import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

export type TomasSpeechBubbleVariant = 'default' | 'success' | 'warning' | 'error' | 'info'

export interface TomasSpeechBubbleColors {
  outline?: string
  background?: string
  text?: string
  accent?: string
  exterior?: string
}

interface TomasSpeechBubbleProps {
  title?: string
  message?: string
  visible?: boolean
  animated?: boolean
  variant?: TomasSpeechBubbleVariant
  className?: string
  children?: ReactNode
  minWidth?: number | string
  maxWidth?: number | string
  minHeight?: number | string
  maxHeight?: number | string
  colors?: TomasSpeechBubbleColors
}

const VARIANT_COLORS: Record<TomasSpeechBubbleVariant, string> = {
  default: '#0874B3',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-danger)',
  info: 'var(--color-info)',
}

const INITIAL_SIZE = { width: 400, height: 150 }

function asCssSize(value: number | string | undefined) {
  if (value === undefined) return undefined
  return typeof value === 'number' ? `${value}px` : value
}

function makeBubblePath(width: number, height: number) {
  const inset = 10
  const radius = Math.max(14, Math.min(28, height * 0.2, width * 0.09))
  const tailDepth = Math.min(20, Math.max(14, height * 0.13))
  const tailWidth = Math.min(32, width * 0.12)
  const tailStart = Math.max(inset + radius + 12, Math.min(width * 0.25, 88))
  const bodyBottom = height - inset - tailDepth
  const right = width - inset
  const bottomLeft = inset + radius

  return [
    `M ${bottomLeft} ${inset}`,
    `H ${right - radius}`,
    `Q ${right} ${inset} ${right} ${inset + radius}`,
    `V ${bodyBottom - radius}`,
    `Q ${right} ${bodyBottom} ${right - radius} ${bodyBottom}`,
    `H ${tailStart + tailWidth}`,
    `Q ${tailStart + tailWidth * 0.72} ${bodyBottom} ${tailStart + tailWidth * 0.55} ${bodyBottom + tailDepth * 0.48}`,
    `L ${tailStart + tailWidth * 0.22} ${height - inset}`,
    `L ${tailStart + tailWidth * 0.18} ${bodyBottom}`,
    `H ${bottomLeft}`,
    `Q ${inset} ${bodyBottom} ${inset} ${bodyBottom - radius}`,
    `V ${inset + radius}`,
    `Q ${inset} ${inset} ${bottomLeft} ${inset}`,
    'Z',
  ].join(' ')
}

export function TomasSpeechBubble({
  title,
  message,
  visible = true,
  animated = true,
  variant = 'default',
  className = '',
  children,
  minWidth,
  maxWidth = 420,
  minHeight = 120,
  maxHeight,
  colors,
}: TomasSpeechBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState(INITIAL_SIZE)

  useEffect(() => {
    const element = bubbleRef.current
    if (!element || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width, height } = entry.contentRect
      if (width > 0 && height > 0) {
        setSize((current) =>
          Math.abs(current.width - width) < 0.5 && Math.abs(current.height - height) < 0.5
            ? current
            : { width, height },
        )
      }
    })

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  if (!visible) return null

  const outline = colors?.outline ?? VARIANT_COLORS[variant]
  const customProperties = {
    '--speech-outline': outline,
    '--speech-accent': colors?.accent ?? outline,
    '--speech-fill': colors?.background ?? '#FFFFFF',
    '--speech-text': colors?.text ?? '#1D1D1D',
    '--speech-exterior': colors?.exterior ?? '#FFFFFF',
  } as CSSProperties

  const bubbleStyle: CSSProperties = {
    ...customProperties,
    minWidth: asCssSize(minWidth),
    maxWidth: asCssSize(maxWidth),
    minHeight: asCssSize(minHeight),
  }
  const contentStyle: CSSProperties = maxHeight
    ? { maxHeight: `calc(${asCssSize(maxHeight)} - 38px)`, overflowY: 'auto' }
    : {}
  const path = makeBubblePath(size.width, size.height)
  const contentKey = `${title ?? ''}|${message ?? ''}`

  return (
    <div
      ref={bubbleRef}
      className={`tomas-speech-bubble tomas-speech-bubble--${variant} ${animated ? 'tomas-speech-bubble--animated' : ''} ${className}`.trim()}
      style={bubbleStyle}
      role={variant === 'error' ? 'alert' : 'status'}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      aria-hidden={!visible}
    >
      <svg
        className="tomas-speech-bubble__shape"
        viewBox={`0 0 ${size.width} ${size.height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d={path} className="tomas-speech-bubble__outer" vectorEffect="non-scaling-stroke" />
        <path d={path} className="tomas-speech-bubble__outline" vectorEffect="non-scaling-stroke" />
      </svg>

      <div className="tomas-speech-bubble__content" key={contentKey} style={contentStyle}>
        {children ?? (
          <>
            {title && <p className="tomas-speech-bubble__title">{title}</p>}
            {message && <p className="tomas-speech-bubble__message">{message}</p>}
          </>
        )}
      </div>
    </div>
  )
}
