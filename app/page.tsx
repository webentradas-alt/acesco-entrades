import { createServerSupabase } from '@/lib/supabase-server'
import TheaterClient from './TheaterClient'
import Navbar from '@/components/Navbar'

export default async function HomePage() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: events }, { data: turns }, { data: rooms }, { data: courses }] = await Promise.all([
    supabase.from('events').select('*').order('event_date', { ascending: false }),
    supabase.from('turns').select('*'),
    supabase.from('rooms').select('*'),
    supabase.from('courses').select('*').order('name'),
  ])

  return (
    <>
      <Navbar userEmail={user?.email} />
      <div className="container">
        <TheaterClient
          events={events || []}
          turns={turns || []}
          rooms={rooms || []}
          courses={courses || []}
        />
      </div>
    </>
  )
}
