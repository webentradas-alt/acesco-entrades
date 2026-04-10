import { createServerSupabase } from '@/lib/supabase-server'
import ConfigClient from './ConfigClient'
import Navbar from '@/components/Navbar'

export default async function ConfigPage() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: events }, { data: rooms }, { data: turns }, { data: courses }] = await Promise.all([
    supabase.from('events').select('*').order('event_date', { ascending: false }),
    supabase.from('rooms').select('*').order('name'),
    supabase.from('turns').select('*'),
    supabase.from('courses').select('*').order('name'),
  ])

  return (
    <>
      <Navbar userEmail={user?.email} />
      <div className="container">
        <ConfigClient
          initialEvents={events || []}
          initialRooms={rooms || []}
          initialTurns={turns || []}
          initialCourses={courses || []}
        />
      </div>
    </>
  )
}
