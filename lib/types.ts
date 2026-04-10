export interface Event {
  id: number
  name: string
  event_date: string | null
}

export interface Room {
  id: number
  name: string
  rows: number
  seats_per_row: number
}

export interface Turn {
  id: number
  event_id: number
  room_id: number
  name: string
}

export interface Course {
  id: number
  name: string
}

export interface Ticket {
  id: number
  turn_id: number
  row_number: number
  seat_number: number
  family_name: string
  course_id: number | null
  price: number
  status: 'reserved' | 'paid'
  created_at: string
}
