import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AngkaNaik, MingguAktif, Segmen, TakaranSkor } from '../src/components/app/Dasbor'

describe('Komponen dashboard', () => {
  it('skor yang belum ada tidak pernah tampil sebagai nol', () => {
    const { container } = render(<TakaranSkor skor={null} />)
    expect(container.textContent).toBe('–')
  })

  it('angka akhir langsung ada di DOM', () => {
    render(<AngkaNaik nilai={74} />)
    expect(screen.getByText('74')).toBeTruthy()
  })

  it('hari aktif mengikuti tanggal Jakarta dari server', () => {
    vi.useFakeTimers()
    // 30 Des 02.00 WIB, masih 29 Des di UTC
    vi.setSystemTime(new Date('2026-12-29T19:00:00Z'))
    const { container } = render(<MingguAktif hari={[{ date: '2026-12-30', activity_count: 1 }]} />)
    vi.useRealTimers()
    const hari = container.querySelectorAll('li')
    expect(hari).toHaveLength(7)
    expect(container.querySelectorAll('[data-aktif]')).toHaveLength(1)
    expect(hari[6].hasAttribute('data-aktif')).toBe(true)
  })

  it('Segmen melaporkan pilihan dan menandai yang aktif', () => {
    const pilih = vi.fn()
    render(<Segmen label="Periode" nilai="a" onPilih={pilih} pilihan={[{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }]} />)
    expect(screen.getByRole('button', { name: 'A' }).getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'B' }))
    expect(pilih).toHaveBeenCalledWith('b')
  })
})
