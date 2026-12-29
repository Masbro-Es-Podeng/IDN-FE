import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth/AuthProvider'
import { LaciStar } from '../src/components/landing/sambut/LaciStar'
import Sambut from '../src/pages/Sambut'

describe('Landing', () => {
  it('membuka satu laci STAR pada satu waktu', () => {
    render(<LaciStar />)
    const s = screen.getByRole('button', { name: /Situation/ })
    const r = screen.getByRole('button', { name: /Result/ })
    expect(s.getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(r)
    expect(s.getAttribute('aria-expanded')).toBe('false')
    expect(r.getAttribute('aria-expanded')).toBe('true')
  })

  it('tampil statis dan lengkap saat animasi tidak didukung, dengan satu footer', () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{"error":{"code":"UNAUTHORIZED","message":"x"}}', { status: 401 })))
    const { container } = render(
      <AuthProvider>
        <MemoryRouter>
          <Sambut />
        </MemoryRouter>
      </AuthProvider>,
    )
    expect(container.querySelector('.lp')?.getAttribute('data-gerak')).toBe('tidak')
    expect(screen.getByRole('heading', { level: 1, name: 'Latihan wawancara' })).toBeTruthy()
    expect(container.querySelectorAll('footer')).toHaveLength(1)
    expect(container.querySelector('[data-hero]')).toBeTruthy()
  })
})
