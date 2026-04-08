'use client'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'

const T = {
  en: {
    tagline: "Find out exactly why you're tired — and how to fix it.",
    sub: 'A 5-minute survey analyses your sleep habits and gives you a personalised plan with a schedule, supplements, and products tailored to your biology.',
    features: ['🔍 Root cause diagnosis', '🕙 Sleep schedule', '💊 Supplement plan', '🛒 Product picks', '📅 14-day programme'],
    cta: 'Start Free Survey →',
    note: 'Free results · Pro 14-day plan for €9.99 · No account needed to start',
    stats: [['5 min', 'to complete'], ['10', 'insomnia types diagnosed'], ['14 days', 'pro programme']],
  },
  hr: {
    tagline: 'Saznaj točno zašto si umoran — i kako to riješiti.',
    sub: '5-minutni upitnik analizira tvoje navike spavanja i daje ti personalizirani plan s rasporedom, suplementima i proizvodima prilagođenim tvojoj biologiji.',
    features: ['🔍 Dijagnoza uzroka', '🕙 Raspored sna', '💊 Plan suplementacije', '🛒 Preporučeni proizvodi', '📅 14-dnevni program'],
    cta: 'Počni besplatni upitnik →',
    note: 'Besplatni rezultati · Pro 14-dnevni plan za €9,99 · Nije potreban račun za početak',
    stats: [['5 min', 'za ispunjavanje'], ['10', 'vrsta nesanice'], ['14 dana', 'pro program']],
  },
}

export default function Home() {
  const { lang } = useLanguage()
  const t = T[lang]

  return (
    <main className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-16 text-center">

      <span className="text-5xl mb-6 block">🌙</span>

      <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{
        background: 'linear-gradient(135deg, #6b8cff, #a78bfa)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}>
        Sleep Better
      </h1>

      <p className="text-lg mb-2" style={{ color: '#e6edf3' }}>
        {t.tagline}
      </p>
      <p className="text-sm mb-10 max-w-md leading-relaxed" style={{ color: '#8b949e' }}>
        {t.sub}
      </p>

      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {t.features.map(f => (
          <span key={f} className="px-3 py-1 rounded-full text-xs font-medium"
            style={{ background: 'rgba(107,140,255,0.12)', border: '1px solid rgba(107,140,255,0.25)', color: '#6b8cff' }}>
            {f}
          </span>
        ))}
      </div>

      <Link href="/survey"
        className="inline-block px-8 py-4 rounded-xl text-base font-bold text-white transition-all hover:opacity-90 hover:-translate-y-0.5"
        style={{ background: 'linear-gradient(135deg, #6b8cff, #a78bfa)' }}>
        {t.cta}
      </Link>

      <p className="text-xs mt-4" style={{ color: '#8b949e' }}>
        {t.note}
      </p>

      <div className="mt-16 grid grid-cols-3 gap-8 max-w-sm">
        {t.stats.map(([n, l]) => (
          <div key={n} className="text-center">
            <div className="text-2xl font-bold" style={{ color: '#6b8cff' }}>{n}</div>
            <div className="text-xs mt-1" style={{ color: '#8b949e' }}>{l}</div>
          </div>
        ))}
      </div>

    </main>
  )
}
