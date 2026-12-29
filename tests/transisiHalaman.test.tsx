import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom'
import { useLokasiTransisi } from '../src/lib/transisiHalaman'
import { KolaborasiStar } from '../src/components/landing/KolaborasiStar'

function Aplikasi() {
  return (
    <>
      <Link to="/target">ke target</Link>
      <Link to="/beranda">ke beranda</Link>
      <Routes location={useLokasiTransisi()}>
        <Route path="/beranda" element={<h1>Beranda</h1>} />
        <Route path="/target" element={<h1>Target</h1>} />
      </Routes>
    </>
  )
}
const pasang = () =>
  render(
    <MemoryRouter initialEntries={['/beranda']}>
      <Aplikasi />
    </MemoryRouter>,
  )

afterEach(() => {
  delete (document as unknown as Record<string, unknown>).startViewTransition
  vi.useRealTimers()
})

describe('transisi halaman', () => {
  it('langsung berpindah di browser tanpa View Transitions', () => {
    pasang()
    fireEvent.click(screen.getByText('ke target'))
    expect(screen.getByRole('heading').textContent).toBe('Target')
  })

  it('klik cepat bolak-balik tetap berakhir di tujuan terakhir', async () => {
    const antre: (() => Promise<void>)[] = []
    ;(document as unknown as Record<string, unknown>).startViewTransition = (ubah: () => Promise<void>) => {
      antre.push(ubah)
      return { ready: Promise.resolve(), finished: new Promise(() => {}) }
    }
    pasang()
    fireEvent.click(screen.getByText('ke target'))
    fireEvent.click(screen.getByText('ke beranda'))
    for (const ubah of antre) await act(() => ubah())
    expect(screen.getByRole('heading').textContent).toBe('Beranda')
  })
})

describe('KolaborasiStar', () => {
  it('menampilkan hasil akhir sejak awal dan bisa diputar ulang sampai selesai', () => {
    vi.useFakeTimers()
    const { container } = render(<KolaborasiStar />)
    const menyala = () => container.querySelectorAll('.sorot[data-nyala="true"]').length
    expect(menyala()).toBe(4)
    fireEvent.click(screen.getByRole('button', { name: /Putar ulang/i }))
    expect(menyala()).toBe(0)
    for (let i = 0; i < 8; i++) act(() => void vi.advanceTimersByTime(1200))
    expect(menyala()).toBe(4)
  })
})
