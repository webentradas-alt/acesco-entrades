'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import type { Ticket, Turn, Event, Course } from '@/lib/types'

interface Props {
  initialTickets: Ticket[]
  turns: Turn[]
  events: Event[]
  courses: Course[]
}

export default function ListClient({ initialTickets, turns, events, courses }: Props) {
  const supabase = createClient()
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets)
  const [filterName, setFilterName] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterTurn, setFilterTurn] = useState('')

  async function refresh() {
    const { data } = await supabase.from('tickets').select('*').order('created_at', { ascending: false })
    setTickets(data || [])
  }

  async function markPaid(id: number) {
    await supabase.from('tickets').update({ status: 'paid' }).eq('id', id)
    refresh()
  }

  async function deleteTicket(id: number) {
    if (!confirm('Esborrar aquest ticket?')) return
    await supabase.from('tickets').delete().eq('id', id)
    refresh()
  }

  function printTicket(t: Ticket) {
    const turn = turns.find(x => x.id === t.turn_id)
    const event = events.find(e => e.id === turn?.event_id)
    const course = t.course_id ? courses.find(c => c.id === t.course_id)?.name : null
    const portal = document.getElementById('print-portal-list')
    if (!portal) return
    portal.innerHTML = `
      <div class="ticket">
        <div class="ticket-header">
          <svg width="52" height="52" viewBox="0 0 80 80">
            <polygon points="40,4 72,22 72,58 40,76 8,58 8,22" fill="#F5A800"/>
            <text x="40" y="52" text-anchor="middle" font-size="38" font-family="Georgia,serif" fill="white" font-weight="700">e</text>
          </svg>
          <div class="ticket-school">ESCOLA ACESCO<small>Entrada oficial del festival</small></div>
        </div>
        <div class="ticket-row"><span>Família:</span><strong>${t.family_name}</strong></div>
        <div class="ticket-row"><span>Esdeveniment:</span><strong>${event?.name || '—'}</strong></div>
        <div class="ticket-row"><span>Data:</span><strong>${event?.event_date || '—'}</strong></div>
        <div class="ticket-row"><span>Torn:</span><strong>${turn?.name || '—'}</strong></div>
        ${course ? `<div class="ticket-row"><span>Curs:</span><strong>${course}</strong></div>` : ''}
        <div class="ticket-row"><span>Preu:</span><strong>${t.price.toFixed(2)} €</strong></div>
        <div class="ticket-seat">Fila ${t.row_number}  ·  Butaca ${t.seat_number}</div>
        <div class="ticket-footer">Entrada generada per Escola Acesco · No és vàlida sense segell</div>
      </div>`
    setTimeout(() => window.print(), 80)
  }

  function exportCSV() {
    let csv = '\uFEFFID,Família,Torn,Fila,Butaca,Curs,Preu,Estat,Data\n'
    filtered.forEach(t => {
      const turn = turns.find(x => x.id === t.turn_id)?.name || ''
      const course = t.course_id ? courses.find(c => c.id === t.course_id)?.name || '' : ''
      csv += `${t.id},"${t.family_name}","${turn}",${t.row_number},${t.seat_number},"${course}",${t.price},${t.status},${t.created_at}\n`
    })
    const a = document.createElement('a')
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)
    a.download = 'entrades_acesco.csv'
    a.click()
  }

  let filtered = tickets
  if (filterName) filtered = filtered.filter(t => t.family_name.toLowerCase().includes(filterName.toLowerCase()))
  if (filterStatus) filtered = filtered.filter(t => t.status === filterStatus)
  if (filterTurn) filtered = filtered.filter(t => t.turn_id === parseInt(filterTurn))

  return (
    <>
      <div id="print-portal-list" style={{ display: 'none' }} />
      <div className="card">
        <div className="card-title">Llista de Reserves ({filtered.length})</div>
        <div className="filter-row">
          <div className="form-col">
            <label className="form-label">Cerca per família</label>
            <input className="form-input" value={filterName} onChange={e => setFilterName(e.target.value)} placeholder="Nom família..." />
          </div>
          <div className="form-col">
            <label className="form-label">Estat</label>
            <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">Tots</option>
              <option value="reserved">Reservat</option>
              <option value="paid">Pagat</option>
            </select>
          </div>
          <div className="form-col">
            <label className="form-label">Torn</label>
            <select className="form-select" value={filterTurn} onChange={e => setFilterTurn(e.target.value)}>
              <option value="">Tots els torns</option>
              {turns.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
            <button className="btn btn-outline btn-sm" onClick={exportCSV}>⬇ CSV</button>
            <button className="btn btn-outline btn-sm" onClick={refresh}>↺ Actualitzar</button>
          </div>
        </div>

        {filtered.length === 0
          ? <div className="empty-msg">No hi ha tickets amb els filtres actuals.</div>
          : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Família</th>
                    <th>Torn</th>
                    <th>Fila</th>
                    <th>Butaca</th>
                    <th>Curs</th>
                    <th>Preu</th>
                    <th>Estat</th>
                    <th>Accions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(t => {
                    const turn = turns.find(x => x.id === t.turn_id)
                    const course = t.course_id ? courses.find(c => c.id === t.course_id)?.name || '—' : '—'
                    return (
                      <tr key={t.id}>
                        <td style={{ color: '#aaa' }}>{t.id}</td>
                        <td><strong>{t.family_name}</strong></td>
                        <td>{turn?.name || '—'}</td>
                        <td>{t.row_number}</td>
                        <td>{t.seat_number}</td>
                        <td>{course}</td>
                        <td>{t.price.toFixed(2)} €</td>
                        <td><span className={`badge badge-${t.status}`}>{t.status === 'paid' ? '✔ Pagat' : '⏳ Reservat'}</span></td>
                        <td style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                          {t.status === 'reserved' && (
                            <button className="btn btn-success btn-sm" onClick={() => markPaid(t.id)}>Pagat</button>
                          )}
                          <button className="btn btn-primary btn-sm" onClick={() => printTicket(t)}>🖨</button>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteTicket(t.id)}>🗑</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )
        }
      </div>
    </>
  )
}
