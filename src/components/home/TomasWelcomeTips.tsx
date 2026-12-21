import { useEffect, useMemo, useState } from 'react'
import { TomasSpeechBubble } from '../ui/TomasSpeechBubble'
import { useAuthStore } from '../../store/auth.store'

interface TomasWelcomeTipsProps {
  className: string
}

export function TomasWelcomeTips({ className }: TomasWelcomeTipsProps) {
  const user = useAuthStore((state) => state.user)
  const firstName = user?.full_name.trim().split(/\s+/)[0] || ''
  const tips = useMemo(
    () => [
      {
        title: firstName ? `¡Hola, ${firstName}!` : '¡Hola!',
        message: '¡Bienvenido a GACI! Te compartiré algunos consejos para empezar.',
      },
      {
        title: 'Productos y medidas',
        message: 'Registra las medidas que te proporciona el proveedor para estimar el peso y el volumen de cada pedido.',
      },
      {
        title: 'Prueba las modalidades',
        message: 'Al elegir aéreo o marítimo, los costos del consolidador se actualizan según la modalidad.',
      },
      {
        title: 'Revisa los costos',
        message: 'Los costos de aduana son estimados y sirven como referencia para preparar la cotización.',
      },
    ],
    [firstName],
  )
  const [tipIndex, setTipIndex] = useState(0)
  const [typedMessage, setTypedMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const currentTip = tips[tipIndex]!

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      setTypedMessage(currentTip.message)
      setIsTyping(false)
      return
    }

    setTypedMessage('')
    setIsTyping(true)
    let characterIndex = 0
    const typeTimer = window.setInterval(() => {
      characterIndex += 1
      setTypedMessage(currentTip.message.slice(0, characterIndex))
      if (characterIndex >= currentTip.message.length) {
        window.clearInterval(typeTimer)
        setIsTyping(false)
      }
    }, 28)

    const nextTipTimer = window.setTimeout(
      () => setTipIndex((index) => (index + 1) % tips.length),
      Math.max(6800, currentTip.message.length * 28 + 3800),
    )

    return () => {
      window.clearInterval(typeTimer)
      window.clearTimeout(nextTipTimer)
    }
  }, [currentTip, tips.length])

  return (
    <TomasSpeechBubble
      title={currentTip.title}
      visible
      animated
      variant="default"
      className={className}
    >
      <p className="tomas-typing-message" aria-live="off">
        <span aria-hidden="true">
          {typedMessage}
          {isTyping && <span className="tomas-typing-cursor" aria-hidden="true">|</span>}
        </span>
        <span className="sr-only">{currentTip.message}</span>
      </p>
    </TomasSpeechBubble>
  )
}
