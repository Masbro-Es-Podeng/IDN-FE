import { useRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import { useMunculSaatGulir } from '../src/lib/muncul'

function Contoh() {
  const ref = useRef<HTMLDivElement>(null)
  useMunculSaatGulir(ref)
  return (
    <div ref={ref}>
      <p data-muncul="" id="atas">Layar pertama</p>
      <p data-muncul="" id="bawah">Di bawah layar</p>
    </div>
  )
}

function siapkan() {
  let panggil: IntersectionObserverCallback = () => {}
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(cb: IntersectionObserverCallback, opsi?: IntersectionObserverInit) {
        if (opsi?.rootMargin) panggil = cb
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    return { top: this.id === 'bawah' ? window.innerHeight + 200 : 10 } as DOMRect
  })
  return (el: Element) =>
    act(() => panggil([{ isIntersecting: true, target: el, boundingClientRect: { top: 100 } } as unknown as IntersectionObserverEntry], {} as IntersectionObserver))
}

describe('useMunculSaatGulir', () => {
  it('hanya menyembunyikan elemen di bawah layar, lalu menampilkannya saat terlihat', () => {
    const terlihat = siapkan()
    const { container } = render(<Contoh />)
    const bawah = container.querySelector<HTMLElement>('#bawah')!
    expect(container.querySelector<HTMLElement>('#atas')!.dataset.muncul).toBe('')
    expect(bawah.dataset.muncul).toBe('tunggu')
    terlihat(bawah)
    expect(bawah.dataset.muncul).toBe('tampil')
  })

  it('tidak menyembunyikan apa pun saat pengguna memilih kurangi gerak', () => {
    siapkan()
    document.documentElement.dataset.kurangiGerak = 'true'
    const { container } = render(<Contoh />)
    expect(container.querySelector('[data-muncul="tunggu"]')).toBeNull()
    delete document.documentElement.dataset.kurangiGerak
  })
})
