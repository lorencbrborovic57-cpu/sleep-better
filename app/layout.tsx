import type { Metadata } from 'next'
import './globals.css'
import { LanguageProvider } from '@/lib/language-context'
import LanguageToggle from '@/components/LanguageToggle'

export const metadata: Metadata = {
  title: 'Sleep Better',
  description: 'Take a 5-minute sleep survey and get a personalised plan to fix your sleep.',
  openGraph: {
    title: 'Sleep Better',
    description: 'Personalised sleep analysis and 14-day fix plan.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hr" className="h-full">
      <body className="min-h-full flex flex-col" style={{ position: 'relative', zIndex: 1 }}>
        <LanguageProvider>
          <LanguageToggle />
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}
