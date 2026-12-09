import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { SessionProvider } from '@/components/providers/SessionProvider'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'Architect.ai — AI Architecture & CAD Studio',
  description:
    'Design, coordinate, and engineer code-compliant buildings with Architect.ai — the AI-native architecture and CAD intelligence platform.',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${mono.variable} font-sans bg-background text-foreground antialiased selection:bg-primary/20 selection:text-primary min-h-screen`}
      >
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  )
}
