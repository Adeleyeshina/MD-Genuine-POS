export interface ApiErrorPayload {
  code?: string
  message?: string
  fields?: Record<string, string>
}

interface CurrencyOptions {
  isKobo?: boolean
  symbol?: string
  decimals?: number
}

export function fromKobo(kobo: number): number {
  return kobo / 100
}

export function toKobo(naira: number): number {
  return Math.round(naira * 100)
}

export function formatCurrency(
  amount: number,
  { isKobo = false, symbol = '₦', decimals }: CurrencyOptions = {},
): string {
  const value = isKobo ? fromKobo(amount) : amount
  const hasDecimals = decimals !== undefined ? decimals > 0 : value % 1 !== 0
  const formatted = value.toLocaleString('en-NG', {
    minimumFractionDigits: decimals ?? (hasDecimals ? 2 : 0),
    maximumFractionDigits: decimals ?? 2,
  })
  return `${symbol}${formatted}`
}

export function parseApiError(data: unknown): ApiErrorPayload {
  if (!data || typeof data !== 'object') return {}
  const record = data as Record<string, unknown>
  return {
    code: typeof record.code === 'string' ? record.code : undefined,
    message:
      typeof record.message === 'string'
        ? record.message
        : typeof record.error === 'string'
          ? record.error
          : undefined,
    fields:
      record.fields && typeof record.fields === 'object'
        ? (record.fields as Record<string, string>)
        : undefined,
  }
}
