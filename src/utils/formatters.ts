export function formatCurrency(amount: number, currency: 'USD' | 'HNL' = 'USD'): string {
  return new Intl.NumberFormat('es-HN', { style: 'currency', currency }).format(amount)
}

/** Los importes financieros de una cotización se almacenan en USD. */
export function formatQuotationCurrency(
  amountUsd: number,
  displayCurrency: 'USD' | 'HNL',
  exchangeRate: number,
): string {
  return formatCurrency(displayCurrency === 'HNL' ? amountUsd * exchangeRate : amountUsd, displayCurrency)
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium' }).format(date)
}

/** Formatea una fecha calendario sin convertirla a la zona horaria local. */
export function formatDateOnly(value: string | Date): string {
  const dateText = typeof value === 'string'
    ? value.slice(0, 10)
    : `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, '0')}-${String(value.getUTCDate()).padStart(2, '0')}`
  const [year, month, day] = dateText.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day, 12))
  return new Intl.DateTimeFormat('es-HN', { dateStyle: 'medium', timeZone: 'UTC' }).format(date)
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`
}
