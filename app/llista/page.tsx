import { createServerSupabase } from '@/lib/supabase-server'
import ListClient from './ListClient'
import Navbar from '@/components/Navbar'

export default async function LlistaPage() {
  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  const [{ data: tickets }, { data: turns }, { data: events }, { data: courses }] = await Promise.all([
    supabase.from('tickets').select('*').order('created_at', { ascending: false }),
    supabase.from('turns').select('*'),
    supabase.from('events').select('*'),
    supabase.from('courses').select('*'),
  ])

  return (
    <>
      <Navbar userEmail={user?.email} />
      <div className="container">
        <ListClient
          initialTickets={tickets || []}
          turns={turns || []}
          events={events || []}
          courses={courses || []}
        />
      </div>
    </>
  )
}
