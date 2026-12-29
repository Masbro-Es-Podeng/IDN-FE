import { useId, useState } from 'react'
import { RADAR_NODES } from '../../../data/landingData'
import { sfx } from '../../../lib/efek'

const LACI = [
  { id: 'situation', latar: 'bg-tone-peach' },
  { id: 'task', latar: 'bg-tone-butter' },
  { id: 'action', latar: 'bg-tone-mint' },
  { id: 'result', latar: 'bg-tone-sky' },
].flatMap((l) => {
  const data = RADAR_NODES.find((n) => n.id === l.id)
  return data ? [{ ...l, data }] : []
})

/** Empat unsur STAR sebagai laci: berjajar tegak di layar lebar, bertumpuk di layar sempit. */
export function LaciStar() {
  const [buka, setBuka] = useState('situation')
  const id = useId()

  return (
    <div className="lp-laci">
      {LACI.map(({ id: kunci, latar, data }, i) => {
        const terbuka = buka === kunci
        return (
          <section key={kunci} data-buka-laci={terbuka ? 'ya' : 'tidak'} className={`lp-laci-item ${latar} text-text`}>
            <h3>
              <button
                type="button"
                aria-expanded={terbuka}
                aria-controls={`${id}-${kunci}`}
                onClick={() => {
                  sfx.klik()
                  setBuka(kunci)
                }}
                className="lp-laci-tombol"
              >
                <span aria-hidden="true" className="lp-kecil font-semibold tabular-nums">0{i + 1}/</span>
                <span className="lp-besar lp-laci-nama">{data.labelPendek}</span>
              </button>
            </h3>
            <span aria-hidden="true" className="lp-besar lp-laci-huruf">{data.kode}</span>
            <div id={`${id}-${kunci}`} className="lp-laci-isi">
              <div>
                <div>
                  <p className="lp-teks">{data.deskripsi}</p>
                  <ul className="lp-kecil space-y-1 font-semibold">
                    {data.peranContoh.map((p) => (
                      <li key={p} className="border-t border-text/20 pt-1">{p}</li>
                    ))}
                  </ul>
                  <p className="lp-kecil">{data.buktiKunci}</p>
                </div>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
