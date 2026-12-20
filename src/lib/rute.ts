import type { LangkahRouting } from './tipeApi'

/** Route FE untuk setiap `routing.next_step` dari GET /api/v1/me (BE v2). */
export const RUTE_LANGKAH: Record<LangkahRouting, string> = {
  onboarding: '/onboarding',
  dashboard: '/beranda',
}
