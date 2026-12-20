import type { FieldErrors, FieldValues, Path, UseFormRegister } from 'react-hook-form'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

export interface AdminFieldConfig<T extends FieldValues> {
  name: Path<T>
  label: string
  type: 'text' | 'date' | 'textarea' | 'email' | 'number' | 'select' | 'checkbox'
  options?: { value: string; label: string }[]
  step?: string
}

interface FieldRendererProps<T extends FieldValues> {
  fields: AdminFieldConfig<T>[]
  register: UseFormRegister<T>
  errors: FieldErrors<T>
}

export function FieldRenderer<T extends FieldValues>({ fields, register, errors }: FieldRendererProps<T>) {
  return (
    <>
      {fields.map((field) => {
        const error = errors[field.name]?.message as string | undefined

        if (field.type === 'select') {
          return (
            <Select
              key={field.name}
              label={field.label}
              options={field.options ?? []}
              error={error}
              {...register(field.name)}
            />
          )
        }

        if (field.type === 'checkbox') {
          return (
            <label key={field.name} className="flex items-center gap-2 text-sm text-brand-black">
              <input type="checkbox" className="h-4 w-4 accent-brand-green-action" {...register(field.name)} />
              {field.label}
            </label>
          )
        }

        if (field.type === 'textarea') {
          return (
            <div key={field.name} className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">{field.label}</label>
              <textarea
                className={`min-h-24 rounded-xl border bg-white px-3.5 py-3 text-sm text-brand-black outline-none transition-shadow focus:border-brand-green-action focus:ring-4 focus:ring-brand-green/60 ${error ? 'border-gaci-danger' : 'border-gaci-border'}`}
                rows={3}
                {...register(field.name)}
              />
              {error && <span className="text-xs text-gaci-danger">{error}</span>}
            </div>
          )
        }

        return (
          <Input
            key={field.name}
            label={field.label}
            type={field.type}
            step={field.step}
            error={error}
            {...register(field.name)}
          />
        )
      })}
    </>
  )
}
