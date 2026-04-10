import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Escola Acesco – Gestió d\'Entrades',
  description: 'Sistema de gestió d\'entrades per a festivals escolars',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ca">
      <body>{children}</body>
    </html>
  )
}
