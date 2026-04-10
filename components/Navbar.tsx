'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-client'

export default function Navbar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const links = [
    { href: '/', label: '🎭 Vista Teatre' },
    { href: '/llista', label: '📋 Llista' },
    { href: '/configuracio', label: '⚙️ Configuració' },
  ]

  return (
    <nav className="navbar">
      <Link href="/" className="logo-wrap">
        <svg width="38" height="38" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
          <polygon points="40,4 72,22 72,58 40,76 8,58 8,22" fill="#F5A800"/>
          <text x="40" y="52" textAnchor="middle" fontSize="38" fontFamily="Georgia,serif" fill="white" fontWeight="700">e</text>
        </svg>
        <div className="logo-text">
          <span className="school">ESCOLA</span>
          <span className="name">ACESCO</span>
        </div>
      </Link>

      <div className="nav-links">
        {links.map(l => (
          <Link key={l.href} href={l.href} className={`nav-link ${pathname === l.href ? 'active' : ''}`}>
            {l.label}
          </Link>
        ))}
      </div>

      <div className="nav-sep" />
      {userEmail && <span className="nav-user">👤 {userEmail}</span>}
      <button className="btn btn-outline btn-sm" onClick={logout}>Sortir</button>
    </nav>
  )
}
