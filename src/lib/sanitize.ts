const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|EXEC|EXECUTE|TRUNCATE)\b\s+)/i,
  /(--|\/\*|\*\/|;\s*(SELECT|DROP|DELETE|UPDATE|INSERT))/i,
  /(\bOR\b|\bAND\b)\s+['"]?\d+['"]?\s*=\s*['"]?\d+/i,
  /('\s*(OR|AND)\s*')/i,
]

export function hasSqlInjectionPattern(value: string): boolean {
  return SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(value))
}

export function sanitizeInput(value: string): string {
  return value
    .replaceAll('\0', '')
    .replace(/[<>]/g, '')
    .trim()
}

export function validateSafeInput(value: string): true | string {
  if (hasSqlInjectionPattern(value)) {
    return 'Input contains disallowed characters or patterns'
  }
  return true
}
