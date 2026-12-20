import { useState, type ChangeEvent, type ClipboardEvent, type InputHTMLAttributes, type KeyboardEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  showPasswordToggle?: boolean
}

export function Input({ label, error, className = '', id, type, min, onChange, onKeyDown, onPaste, showPasswordToggle = false, ...props }: InputProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const isNumeric = type === 'number'
  const canTogglePassword = type === 'password' && showPasswordToggle
  const numericMin = isNumeric ? Math.max(0, Number(min ?? 0)) : min

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (isNumeric) {
      const currentValue = event.currentTarget.value
      if (currentValue.startsWith('-') || (currentValue !== '' && Number(currentValue) < 0)) {
        event.currentTarget.value = '0'
      } else {
        const [integerPart = '', ...decimalParts] = currentValue.replace(/[^\d.]/g, '').split('.')
        event.currentTarget.value = decimalParts.length > 0
          ? `${integerPart}.${decimalParts.join('')}`
          : integerPart
      }
    }
    onChange?.(event)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const navigationKeys = ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
    const isShortcut = event.ctrlKey || event.metaKey || event.altKey
    const isAllowedCharacter = /^[0-9.]$/.test(event.key)
    if (isNumeric && !isShortcut && !navigationKeys.includes(event.key) && !isAllowedCharacter) {
      event.preventDefault()
      return
    }
    onKeyDown?.(event)
  }

  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    if (isNumeric) {
      const pastedValue = event.clipboardData.getData('text').trim()
      if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(pastedValue)) {
        event.preventDefault()
        return
      }
    }
    onPaste?.(event)
  }

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-brand-black">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          {...props}
          id={id}
          type={canTogglePassword && isPasswordVisible ? 'text' : type}
          min={numericMin}
          inputMode={isNumeric ? 'decimal' : props.inputMode}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          className={`min-h-10 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-brand-black outline-none transition-shadow placeholder:text-gaci-muted/70 focus:border-brand-green-action focus:ring-4 focus:ring-brand-green/60 disabled:cursor-not-allowed disabled:bg-gaci-background ${canTogglePassword ? 'pr-11' : ''} ${error ? 'border-gaci-danger' : 'border-gaci-border'} ${className}`}
        />
        {canTogglePassword && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            className="absolute inset-y-0 right-2 inline-flex w-7 items-center justify-center text-gaci-muted transition-colors hover:text-brand-black focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-brand-green-action"
            aria-label={isPasswordVisible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={isPasswordVisible}
            aria-controls={id}
          >
            {isPasswordVisible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && <span className="text-xs text-gaci-danger">{error}</span>}
    </div>
  )
}
