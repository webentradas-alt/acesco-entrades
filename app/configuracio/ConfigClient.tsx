'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'
import type { Event, Room, Turn, Course } from '@/lib/types'

interface Props {
  initialEvents: Event[]
  initialRooms: Room[]
  initialTurns: Turn[]
  initialCourses: Course[]
}

export default function ConfigClient({ initialEvents, initialRooms, initialTurns, initialCourses }: Props) {
  const supabase = createClient()
  const [events, setEvents] = useState<Event[]>(initialEvents)
  const [rooms, setRooms] = useState<Room[]>(initialRooms)
  const [turns, setTurns] = useState<Turn[]>(initialTurns)
  const [courses, setCourses] = useState<Course[]>(initialCourses)

  // Event form
  const [evName, setEvName] = useState('')
  const [evDate, setEvDate] = useState('')

  // Room form
  const [roomName, setRoomName] = useState('')
  const [roomRows, setRoomRows] = useState('8')
  const [roomSeats, setRoomSeats] = useState('12')

  // Turn form
  const [turnName, setTurnName] = useState('')
  const [turnEvent, setTurnEvent] = useState('')
  const [turnRoom, setTurnRoom] = useState('')

  // Course form
  const [courseName, setCourseName] = useState('')

  async function addEvent() {
    if (!evName.trim()) return
    const { data, error } = await supabase.from('events').insert({ name: evName.trim(), event_date: evDate || null }).select().single()
    if (!error && data) { setEvents(prev => [...prev, data]); setEvName(''); setEvDate('') }
    else if (error) alert('Error: ' + error.message)
  }

  async function deleteEvent(id: number) {
    if (!confirm('Esborrar esdeveniment i tots els seus torns i tickets?')) return
    await supabase.from('events').delete().eq('id', id)
    setEvents(prev => prev.filter(e => e.id !== id))
    setTurns(prev => prev.filter(t => t.event_id !== id))
  }

  async function addRoom() {
    if (!roomName.trim()) return
    const { data, error } = await supabase.from('rooms').insert({
      name: roomName.trim(), rows: parseInt(roomRows) || 8, seats_per_row: parseInt(roomSeats) || 12
    }).select().single()
    if (!error && data) { setRooms(prev => [...prev, data]); setRoomName('') }
    else if (error) alert('Error: ' + error.message)
  }

  async function deleteRoom(id: number) {
    if (!confirm('Esborrar sala?')) return
    await supabase.from('rooms').delete().eq('id', id)
    setRooms(prev => prev.filter(r => r.id !== id))
  }

  async function addTurn() {
    if (!turnName.trim() || !turnEvent || !turnRoom) { alert('Omple tots els camps del torn.'); return }
    const { data, error } = await supabase.from('turns').insert({
      name: turnName.trim(), event_id: parseInt(turnEvent), room_id: parseInt(turnRoom)
    }).select().single()
    if (!error && data) { setTurns(prev => [...prev, data]); setTurnName('') }
    else if (error) alert('Error: ' + error.message)
  }

  async function deleteTurn(id: number) {
    if (!confirm('Esborrar torn i tots els seus tickets?')) return
    await supabase.from('turns').delete().eq('id', id)
    setTurns(prev => prev.filter(t => t.id !== id))
  }

  async function addCourse() {
    if (!courseName.trim()) return
    const { data, error } = await supabase.from('courses').insert({ name: courseName.trim() }).select().single()
    if (!error && data) { setCourses(prev => [...prev, data]); setCourseName('') }
    else if (error) alert('Error: ' + error.message)
  }

  async function deleteCourse(id: number) {
    await supabase.from('courses').delete().eq('id', id)
    setCourses(prev => prev.filter(c => c.id !== id))
  }

  return (
    <>
      {/* EVENTS */}
      <div className="card">
        <div className="card-title">Esdeveniments</div>
        <div className="form-row">
          <div className="form-col">
            <label className="form-label">Nom de l&apos;esdeveniment</label>
            <input className="form-input" value={evName} onChange={e => setEvName(e.target.value)} placeholder="Ex: Festival de Nadal 2026" />
          </div>
          <div className="form-col" style={{ maxWidth: '160px' }}>
            <label className="form-label">Data</label>
            <input className="form-input" type="date" value={evDate} onChange={e => setEvDate(e.target.value)} />
          </div>
          <div style={{ marginTop: 'auto' }}>
            <button className="btn btn-primary btn-sm" onClick={addEvent}>+ Afegir</button>
          </div>
        </div>
        {events.length === 0
          ? <div className="info-msg">No hi ha esdeveniments. Crea&apos;n un per començar.</div>
          : (
            <table><thead><tr><th>Nom</th><th>Data</th><th></th></tr></thead>
            <tbody>{events.map(e => (
              <tr key={e.id}>
                <td>{e.name}</td>
                <td>{e.event_date || '—'}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => deleteEvent(e.id)}>Esborrar</button></td>
              </tr>
            ))}</tbody></table>
          )
        }
      </div>

      {/* ROOMS */}
      <div className="card">
        <div className="card-title">Sales</div>
        <div className="form-row">
          <div className="form-col">
            <label className="form-label">Nom de la sala</label>
            <input className="form-input" value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="Ex: Sala Principal" />
          </div>
          <div className="form-col" style={{ maxWidth: '130px' }}>
            <label className="form-label">Núm. de files</label>
            <input className="form-input" type="number" min="1" max="30" value={roomRows} onChange={e => setRoomRows(e.target.value)} />
          </div>
          <div className="form-col" style={{ maxWidth: '150px' }}>
            <label className="form-label">Butaques per fila</label>
            <input className="form-input" type="number" min="1" max="40" value={roomSeats} onChange={e => setRoomSeats(e.target.value)} />
          </div>
          <div style={{ marginTop: 'auto' }}>
            <button className="btn btn-primary btn-sm" onClick={addRoom}>+ Afegir</button>
          </div>
        </div>
        {rooms.length === 0
          ? <div className="info-msg">No hi ha sales.</div>
          : (
            <table><thead><tr><th>Nom</th><th>Files</th><th>Butaques/fila</th><th>Total</th><th></th></tr></thead>
            <tbody>{rooms.map(r => (
              <tr key={r.id}>
                <td>{r.name}</td><td>{r.rows}</td><td>{r.seats_per_row}</td><td>{r.rows * r.seats_per_row}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => deleteRoom(r.id)}>Esborrar</button></td>
              </tr>
            ))}</tbody></table>
          )
        }
      </div>

      {/* TURNS */}
      <div className="card">
        <div className="card-title">Torns</div>
        <div className="form-row">
          <div className="form-col">
            <label className="form-label">Nom del torn</label>
            <input className="form-input" value={turnName} onChange={e => setTurnName(e.target.value)} placeholder="Ex: Torn Matí" />
          </div>
          <div className="form-col">
            <label className="form-label">Esdeveniment</label>
            <select className="form-select" value={turnEvent} onChange={e => setTurnEvent(e.target.value)}>
              <option value="">— Selecciona —</option>
              {events.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
          </div>
          <div className="form-col">
            <label className="form-label">Sala</label>
            <select className="form-select" value={turnRoom} onChange={e => setTurnRoom(e.target.value)}>
              <option value="">— Selecciona —</option>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name} ({r.rows}×{r.seats_per_row})</option>)}
            </select>
          </div>
          <div style={{ marginTop: 'auto' }}>
            <button className="btn btn-primary btn-sm" onClick={addTurn}>+ Afegir</button>
          </div>
        </div>
        {turns.length === 0
          ? <div className="info-msg">No hi ha torns.</div>
          : (
            <table><thead><tr><th>Nom</th><th>Esdeveniment</th><th>Sala</th><th></th></tr></thead>
            <tbody>{turns.map(t => {
              const ev = events.find(e => e.id === t.event_id)?.name || '—'
              const rm = rooms.find(r => r.id === t.room_id)?.name || '—'
              return (
                <tr key={t.id}>
                  <td>{t.name}</td><td>{ev}</td><td>{rm}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => deleteTurn(t.id)}>Esborrar</button></td>
                </tr>
              )
            })}</tbody></table>
          )
        }
      </div>

      {/* COURSES */}
      <div className="card">
        <div className="card-title">Cursos</div>
        <div className="form-row">
          <div className="form-col" style={{ maxWidth: '260px' }}>
            <label className="form-label">Nom del curs</label>
            <input className="form-input" value={courseName} onChange={e => setCourseName(e.target.value)}
              placeholder="Ex: P3, 1r Primària..." onKeyDown={e => e.key === 'Enter' && addCourse()} />
          </div>
          <div style={{ marginTop: 'auto' }}>
            <button className="btn btn-primary btn-sm" onClick={addCourse}>+ Afegir</button>
          </div>
        </div>
        {courses.length === 0
          ? <div className="info-msg">No hi ha cursos.</div>
          : (
            <table><thead><tr><th>Nom</th><th></th></tr></thead>
            <tbody>{courses.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => deleteCourse(c.id)}>Esborrar</button></td>
              </tr>
            ))}</tbody></table>
          )
        }
      </div>
    </>
  )
}
