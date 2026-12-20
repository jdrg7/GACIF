import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEventHandler,
  type ForwardedRef,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Search } from 'lucide-react'

interface SelectOption {
  value: string
  label: string
}

interface SelectProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onBlur' | 'value' | 'defaultValue'> {
  label?: string
  options: SelectOption[]
  error?: string
  value?: string
  defaultValue?: string
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void
  onBlur?: FocusEventHandler<HTMLInputElement>
}

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-HN').trim()
}

function assignRef(ref: ForwardedRef<HTMLInputElement>, element: HTMLInputElement | null) {
  if (typeof ref === 'function') ref(element)
  else if (ref) ref.current = element
}

export const Select = forwardRef<HTMLInputElement, SelectProps>(function Select(
  {
    label,
    options,
    error,
    className = '',
    id,
    name,
    value,
    defaultValue,
    disabled,
    required,
    onChange,
    onBlur,
    ...inputAttributes
  },
  forwardedRef,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const listboxId = `${inputId}-options`
  const rootRef = useRef<HTMLDivElement>(null)
  const listboxRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [internalValue, setInternalValue] = useState(defaultValue ?? '')
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [listboxPosition, setListboxPosition] = useState<{ top: number; left: number; width: number; maxHeight: number } | null>(null)
  const selectedValue = value ?? internalValue
  const selectedOption = options.find((option) => option.value === selectedValue)

  const setInputRef = useCallback((element: HTMLInputElement | null) => {
    inputRef.current = element
    assignRef(forwardedRef, element)
  }, [forwardedRef])

  const filteredOptions = useMemo(() => {
    const search = normalizeSearch(query)
    if (!search) return options
    return options.filter((option) => normalizeSearch(option.label).includes(search))
  }, [options, query])

  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (
        event.target instanceof Node
        && !rootRef.current?.contains(event.target)
        && !listboxRef.current?.contains(event.target)
      ) {
        setIsOpen(false)
        setQuery('')
        setActiveIndex(-1)
      }
    }

    document.addEventListener('pointerdown', handleOutsidePointer)
    return () => document.removeEventListener('pointerdown', handleOutsidePointer)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      setListboxPosition(null)
      return
    }

    function updateListboxPosition() {
      const input = inputRef.current
      if (!input) return
      const rect = input.getBoundingClientRect()
      const width = Math.min(rect.width, window.innerWidth - 16)
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8))
      const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - 16)
      const spaceAbove = Math.max(0, rect.top - 16)
      const openAbove = spaceBelow < 200 && spaceAbove > spaceBelow
      const maxHeight = Math.max(96, Math.min(256, openAbove ? spaceAbove : spaceBelow))
      const top = openAbove ? Math.max(8, rect.top - maxHeight - 8) : rect.bottom + 8
      setListboxPosition({ top, left, width, maxHeight })
    }

    updateListboxPosition()
    window.addEventListener('resize', updateListboxPosition)
    window.addEventListener('scroll', updateListboxPosition, true)
    return () => {
      window.removeEventListener('resize', updateListboxPosition)
      window.removeEventListener('scroll', updateListboxPosition, true)
    }
  }, [isOpen])

  // React Hook Form can hydrate a registered field from async edit data through its ref.
  useEffect(() => {
    if (value !== undefined) return
    const registeredValue = inputRef.current?.value
    if (registeredValue && options.some((option) => option.value === registeredValue)) {
      setInternalValue(registeredValue)
    }
  }, [options, value])

  function openOptions() {
    if (disabled) return
    setQuery('')
    setActiveIndex(-1)
    setIsOpen(true)
  }

  function selectOption(option: SelectOption) {
    setInternalValue(option.value)
    setQuery('')
    setIsOpen(false)
    setActiveIndex(-1)

    const target = { name: name ?? '', value: option.value }
    onChange?.({ target, currentTarget: target } as ChangeEvent<HTMLSelectElement>)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!isOpen) openOptions()
      else setActiveIndex((index) => Math.min(index + 1, filteredOptions.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) openOptions()
      else setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && isOpen) {
      event.preventDefault()
      const option = filteredOptions[activeIndex]
      if (option) selectOption(option)
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      setIsOpen(false)
      setQuery('')
      setActiveIndex(-1)
    } else if (event.key === 'Tab') {
      setIsOpen(false)
      setQuery('')
      setActiveIndex(-1)
    }
  }

  return (
    <div ref={rootRef} className="relative flex min-w-0 flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-brand-black">
          {label}{required && <span className="ml-1 text-gaci-danger" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <input
          {...inputAttributes}
          ref={setInputRef}
          id={inputId}
          name={name}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-activedescendant={isOpen && activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          disabled={disabled}
          aria-required={required}
          value={isOpen ? query : selectedValue === '' ? '' : selectedOption?.label ?? ''}
          placeholder={isOpen ? 'Escribe para buscar...' : 'Selecciona...'}
          onFocus={(event) => {
            const registeredValue = event.currentTarget.value
            if (options.some((option) => option.value === registeredValue)) setInternalValue(registeredValue)
            openOptions()
          }}
          onClick={() => { if (!isOpen) openOptions() }}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(-1)
            setIsOpen(true)
          }}
          onKeyDown={handleKeyDown}
          onBlur={onBlur}
          className={`min-h-10 w-full rounded-xl border bg-white py-2.5 pl-4 pr-10 text-sm text-brand-black outline-none transition-shadow placeholder:text-gaci-muted/70 focus:border-brand-green-action focus:ring-4 focus:ring-brand-green/60 disabled:cursor-not-allowed disabled:bg-gaci-background ${error ? 'border-gaci-danger' : 'border-gaci-border'} ${className}`}
        />
        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (isOpen) {
              setIsOpen(false)
              setQuery('')
              setActiveIndex(-1)
            } else {
              openOptions()
            }
          }}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-gaci-muted transition-colors hover:text-brand-black disabled:cursor-not-allowed"
          aria-label={isOpen ? 'Cerrar opciones' : 'Mostrar opciones'}
        >
          {isOpen ? <Search size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </button>
      </div>

      {isOpen && listboxPosition && createPortal((
        <div
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-label={label ?? 'Opciones'}
          style={{
            position: 'fixed',
            top: listboxPosition.top,
            left: listboxPosition.left,
            width: listboxPosition.width,
            maxHeight: listboxPosition.maxHeight,
            zIndex: 70,
          }}
          className="overflow-y-auto rounded-2xl border border-gaci-border bg-white p-1.5 shadow-[0_16px_48px_-20px_rgba(29,29,29,0.3)]"
        >
          {filteredOptions.length > 0 ? filteredOptions.map((option, index) => {
            const selected = option.value === selectedValue
            const active = index === activeIndex
            return (
              <div
                key={`${option.value}-${option.label}`}
                id={`${listboxId}-${index}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => selectOption(option)}
                className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                  active ? 'bg-brand-green/45 text-brand-black' : 'text-brand-black hover:bg-gaci-background'
                }`}
              >
                <span className="min-w-0 truncate">{option.label}</span>
                {selected && <Check size={16} className="shrink-0 text-brand-green-action" aria-hidden="true" />}
              </div>
            )
          }) : (
            <p className="px-3 py-4 text-center text-xs text-gaci-muted">No hay opciones que coincidan.</p>
          )}
        </div>
      ), document.body)}

      {error && <span id={`${inputId}-error`} className="text-xs text-gaci-danger">{error}</span>}
    </div>
  )
})
