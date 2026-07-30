type ClassValue = string | number | false | null | undefined

/** Concatena classes ignorando valores falsy. Sem dependência externa. */
export function cn(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ')
}
