/**
 * Sanitasi return path pasca-login agar selalu same-origin relative path
 * dan tidak dapat dipakai untuk open redirect atau redirect loop.
 */
const DISALLOWED_RETURN_PREFIXES = ['/login', '/register', '/mulai', '/onboarding', '/admin']

function hasControlOrBackslash(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i)
    if (code <= 0x1f || code === 0x7f || code === 0x5c) return true
  }
  return false
}

export function safeReturnPath(raw: unknown, fallback = '/beranda'): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/')) return fallback
  if (trimmed.startsWith('//') || trimmed.startsWith('/\\')) return fallback
  if (hasControlOrBackslash(trimmed)) return fallback
  if (trimmed.includes('://')) return fallback

  let decoded: string
  try {
    decoded = decodeURIComponent(trimmed)
  } catch {
    return fallback
  }
  if (decoded.startsWith('//') || decoded.includes('\\') || decoded.includes('://')) {
    return fallback
  }

  let parsed: URL
  try {
    parsed = new URL(trimmed, 'https://inkarier.local')
  } catch {
    return fallback
  }

  if (parsed.origin !== 'https://inkarier.local' || !parsed.pathname.startsWith('/')) {
    return fallback
  }

  const lowerPath = parsed.pathname.toLowerCase()
  if (DISALLOWED_RETURN_PREFIXES.some((prefix) => lowerPath === prefix || lowerPath.startsWith(`${prefix}/`))) {
    return fallback
  }

  return `${parsed.pathname}${parsed.search}${parsed.hash}`
}
