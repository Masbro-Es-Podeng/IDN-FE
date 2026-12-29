import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider } from '../src/auth/AuthProvider'
import { NavLinks } from '../src/components/landing/NavLinks'

const HALAMAN = [
  { to: '/', label: 'Beranda' },
  { to: '/fitur', label: 'Fitur' },
]

function pasang(tampil: boolean) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('{"error":{"code":"UNAUTHORIZED","message":"x"}}', { status: 401 })))
  vi.stubGlobal('scrollTo', vi.fn())
  const isi = (t: boolean) => (
    <AuthProvider>
      <MemoryRouter>
        <NavLinks tampil={t} halaman={HALAMAN} />
      </MemoryRouter>
    </AuthProvider>
  )
  const r = render(isi(tampil))
  return { ...r, ubah: (t: boolean) => r.rerender(isi(t)) }
}

describe('NavLinks', () => {
  it('menyembunyikan link sampai logo ditekan, lalu menutupnya lewat Esc dan klik di luar', () => {
    pasang(true)
    const logo = screen.getByRole('button', { name: /Buka menu halaman/i })
    expect(screen.queryByRole('link', { name: 'Fitur' })).toBeNull()

    fireEvent.click(logo)
    expect(logo.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Fitur' })).toBeTruthy()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('link', { name: 'Fitur' })).toBeNull()

    fireEvent.click(logo)
    fireEvent.click(logo)
    expect(logo.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('link', { name: 'Fitur' })).toBeNull()

    fireEvent.click(logo)
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('link', { name: 'Fitur' })).toBeNull()
  })

  it('menutup daftar saat kembali ke hero', () => {
    const { container, ubah } = pasang(true)
    fireEvent.click(screen.getByRole('button', { name: /Buka menu halaman/i }))
    ubah(false)
    expect(container.querySelector('[data-nav="sembunyi"]')).toBeTruthy()
    ubah(true)
    expect(screen.queryByRole('link', { name: 'Fitur' })).toBeNull()
  })
})
