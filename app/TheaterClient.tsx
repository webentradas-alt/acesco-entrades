'use client'
import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase-client'
import type { Event, Turn, Room, Course, Ticket } from '@/lib/types'

interface Props {
  events: Event[]
  turns: Turn[]
  rooms: Room[]
  courses: Course[]
}

type ModalState =
  | { type: 'create'; row: number; seat: number }
  | { type: 'view'; ticket: Ticket }
  | null

export default function TheaterClient({ events, turns, rooms, courses }: Props) {
  const supabase = createClient()
  const [eventId, setEventId] = useState<number | null>(null)
  const [turnId, setTurnId] = useState<number | null>(null)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState<ModalState>(null)

  // Form state for create modal
  const [fname, setFname] = useState('')
  const [courseId, setCourseId] = useState<number | ''>('')
  const [price, setPrice] = useState('3')
  const [status, setStatus] = useState<'reserved' | 'paid'>('reserved')
  const [saving, setSaving] = useState(false)

  const eventTurns = turns.filter(t => t.event_id === eventId)

  const fetchTickets = useCallback(async () => {
    if (!turnId) { setTickets([]); return }
    setLoading(true)
    const { data } = await supabase.from('tickets').select('*').eq('turn_id', turnId)
    setTickets(data || [])
    setLoading(false)
  }, [turnId, supabase])

  useEffect(() => { fetchTickets() }, [fetchTickets])

  function selectEvent(id: number) {
    setEventId(id)
    setTurnId(null)
    setTickets([])
  }

  function selectTurn(id: number) {
    setTurnId(id)
  }

  function getRoom() {
    if (!turnId) return null
    const turn = turns.find(t => t.id === turnId)
    if (!turn) return null
    return rooms.find(r => r.id === turn.room_id) || null
  }

  function getSeat(row: number, seat: number) {
    return tickets.find(t => t.row_number === row && t.seat_number === seat)
  }

  function clickSeat(row: number, seat: number) {
    const ticket = getSeat(row, seat)
    if (ticket) setModal({ type: 'view', ticket })
    else { setFname(''); setCourseId(''); setPrice('3'); setStatus('reserved'); setModal({ type: 'create', row, seat }) }
  }

  async function createTicket() {
    if (!fname.trim() || !turnId || modal?.type !== 'create') return
    setSaving(true)
    const { error } = await supabase.from('tickets').insert({
      turn_id: turnId,
      row_number: modal.row,
      seat_number: modal.seat,
      family_name: fname.trim(),
      course_id: courseId || null,
      price: parseFloat(price) || 0,
      status,
    })
    setSaving(false)
    if (!error) { setModal(null); fetchTickets() }
    else alert('Error en guardar: ' + error.message)
  }

  async function markPaid(ticketId: number) {
    await supabase.from('tickets').update({ status: 'paid' }).eq('id', ticketId)
    setModal(null)
    fetchTickets()
  }

  async function deleteTicket(ticketId: number) {
    if (!confirm('Esborrar aquest ticket?')) return
    await supabase.from('tickets').delete().eq('id', ticketId)
    setModal(null)
    fetchTickets()
  }

  function printTicket(ticket: Ticket) {
    const turn = turns.find(t => t.id === ticket.turn_id)
    const event = events.find(e => e.id === turn?.event_id)
    const course = ticket.course_id ? courses.find(c => c.id === ticket.course_id)?.name : null

    const portal = document.getElementById('print-portal')
    if (!portal) return
    portal.innerHTML = `
      <div class="ticket">
        <div class="ticket-header">
          <svg width="52" height="52" viewBox="0 0 80 80">
            <polygon points="40,4 72,22 72,58 40,76 8,58 8,22" fill="#F5A800"/>
            <text x="40" y="52" text-anchor="middle" font-size="38" font-family="Georgia,serif" fill="white" font-weight="700">e</text>
          </svg>
          <div>
            <div class="ticket-school">ESCOLA ACESCO<small>Entrada oficial del festival</small></div>
          </div>
        </div>
        <div class="ticket-row"><span>Família:</span><strong>${ticket.family_name}</strong></div>
        <div class="ticket-row"><span>Esdeveniment:</span><strong>${event?.name || '—'}</strong></div>
        <div class="ticket-row"><span>Data:</span><strong>${event?.event_date || '—'}</strong></div>
        <div class="ticket-row"><span>Torn:</span><strong>${turn?.name || '—'}</strong></div>
        ${course ? `<div class="ticket-row"><span>Curs:</span><strong>${course}</strong></div>` : ''}
        <div class="ticket-row"><span>Preu:</span><strong>${ticket.price.toFixed(2)} €</strong></div>
        <div class="ticket-seat">Fila ${ticket.row_number}  ·  Butaca ${ticket.seat_number}</div>
        <div class="ticket-footer">Entrada generada per Escola Acesco · No és vàlida sense segell</div>
      </div>`
    setModal(null)
    setTimeout(() => window.print(), 80)
  }

  const room = getRoom()
  const total = room ? room.rows * room.seats_per_row : 0
  const paid = tickets.filter(t => t.status === 'paid').length
  const reserved = tickets.filter(t => t.status === 'reserved').length
  const free = total - paid - reserved

  return (
    <>
      {/* Hidden print portal */}
      <div id="print-portal" style={{ display: 'none' }} />

      {/* Event + Turn selector */}
      <div className="card">
        <div className="card-title">Selecció d&apos;Esdeveniment i Torn</div>
        <div className="form-row">
          <div className="form-col">
            <label className="form-label">Esdeveniment</label>
            <select className="form-select" value={eventId || ''} onChange={e => selectEvent(parseInt(e.target.value))}>
              <option value="">— Selecciona —</option>
              {events.map(ev => (
                <option key={ev.id} value={ev.id}>{ev.name}{ev.event_date ? ` (${ev.event_date})` : ''}</option>
              ))}
            </select>
          </div>
        </div>
        {eventId && (
          <div>
            <label className="form-label">Torn</label>
            <div className="turns-selector">
              {eventTurns.length === 0
                ? <span style={{ color: '#aaa', fontSize: '12px' }}>No hi ha torns per aquest esdeveniment. Crea&apos;ls a Configuració.</span>
                : eventTurns.map(t => (
                  <button key={t.id} onClick={() => selectTurn(t.id)}
                    className={`turn-btn ${turnId === t.id ? 'turn-btn-active' : ''}`}>
                    {t.name}
                  </button>
                ))
              }
            </div>
          </div>
        )}
      </div>

      {/* Stats */}
      {turnId && room && (
        <div className="stats-grid">
          <div className="stat-card stat-total"><div className="stat-num">{total}</div><div className="stat-label">Total seients</div></div>
          <div className="stat-card stat-free"><div className="stat-num">{loading ? '…' : free}</div><div className="stat-label">Lliures</div></div>
          <div className="stat-card stat-reserved"><div className="stat-num">{loading ? '…' : reserved}</div><div className="stat-label">Reservats</div></div>
          <div className="stat-card stat-paid"><div className="stat-num">{loading ? '…' : paid}</div><div className="stat-label">Pagats</div></div>
        </div>
      )}

      {/* Theater grid */}
      <div className="card">
        <div className="card-title">Plànol de Sala</div>
        {!turnId
          ? <div className="empty-msg">Selecciona un esdeveniment i torn per veure la sala.</div>
          : !room
          ? <div className="info-msg">La sala assignada a aquest torn no existeix.</div>
          : loading
          ? <div className="loading">Carregant seients…</div>
          : (
            <div className="theater-wrap">
              <div className="theater-stage">ESCENARI</div>
              {Array.from({ length: room.rows }, (_, ri) => {
                const row = ri + 1
                return (
                  <div key={row} className="theater-row">
                    <div className="row-label">{row}</div>
                    {Array.from({ length: room.seats_per_row }, (_, si) => {
                      const seat = si + 1
                      const ticket = getSeat(row, seat)
                      const cls = ticket ? `seat seat-${ticket.status}` : 'seat seat-free'
                      const tip = ticket ? ticket.family_name : `Fila ${row} Butaca ${seat}`
                      return (
                        <div key={seat} className={cls} title={tip} onClick={() => clickSeat(row, seat)}>
                          {seat}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          )
        }
        <div className="legend">
          <div className="legend-item"><div className="legend-dot legend-dot-free" />&nbsp;Lliure</div>
          <div className="legend-item"><div className="legend-dot legend-dot-reserved" />&nbsp;Reservat</div>
          <div className="legend-item"><div className="legend-dot legend-dot-paid" />&nbsp;Pagat</div>
        </div>
      </div>

      {/* CREATE MODAL */}
      {modal?.type === 'create' && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(null) }}>
          <div className="modal">
            <h3>Nou Ticket — Fila {modal.row} / Butaca {modal.seat}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label className="form-label">Nom de la família *</label>
                <input className="form-input" autoFocus value={fname} onChange={e => setFname(e.target.value)}
                  placeholder="Cognoms Família" onKeyDown={e => e.key === 'Enter' && createTicket()} />
              </div>
              <div>
                <label className="form-label">Curs de l&apos;alumne</label>
                <select className="form-select" value={courseId} onChange={e => setCourseId(e.target.value ? parseInt(e.target.value) : '')}>
                  <option value="">— Opcional —</option>
                  {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-row">
                <div className="form-col">
                  <label className="form-label">Preu (€)</label>
                  <input className="form-input" type="number" min="0" step="0.5" value={price} onChange={e => setPrice(e.target.value)} />
                </div>
                <div className="form-col">
                  <label className="form-label">Estat</label>
                  <select className="form-select" value={status} onChange={e => setStatus(e.target.value as 'reserved' | 'paid')}>
                    <option value="reserved">Reservat</option>
                    <option value="paid">Pagat</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn btn-success" onClick={createTicket} disabled={!fname.trim() || saving}>{saving ? 'Guardant…' : '✔ Guardar'}</button>
              <button className="btn btn-outline" onClick={() => setModal(null)}>Cancel·lar</button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {modal?.type === 'view' && (() => {
        const t = modal.ticket
        const turn = turns.find(x => x.id === t.turn_id)
        const event = events.find(e => e.id === turn?.event_id)
        const course = t.course_id ? courses.find(c => c.id === t.course_id)?.name : null
        return (
          <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(null) }}>
            <div className="modal">
              <h3>Seient: Fila {t.row_number} / Butaca {t.seat_number}</h3>
              <div>
                <div className="modal-info-row"><span>Família</span><strong>{t.family_name}</strong></div>
                {course && <div className="modal-info-row"><span>Curs</span><strong>{course}</strong></div>}
                <div className="modal-info-row"><span>Torn</span><strong>{turn?.name || '—'}</strong></div>
                <div className="modal-info-row"><span>Preu</span><strong>{t.price.toFixed(2)} €</strong></div>
                <div className="modal-info-row">
                  <span>Estat</span>
                  <span className={`badge badge-${t.status}`}>{t.status === 'paid' ? '✔ Pagat' : '⏳ Reservat'}</span>
                </div>
              </div>
              <div className="modal-actions">
                {t.status === 'reserved' && (
                  <button className="btn btn-success btn-sm" onClick={() => markPaid(t.id)}>✔ Marcar Pagat</button>
                )}
                <button className="btn btn-primary btn-sm" onClick={() => printTicket(t)}>🖨 Imprimir</button>
                <button className="btn btn-danger btn-sm" onClick={() => deleteTicket(t.id)}>🗑 Esborrar</button>
                <button className="btn btn-outline btn-sm" onClick={() => setModal(null)}>Tancar</button>
              </div>
            </div>
          </div>
        )
      })()}
    </>
  )
}
