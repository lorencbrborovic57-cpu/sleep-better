'use client'

import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import type { SurveyResult } from '@/types/survey'

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 70 ? '#3fb950' : score >= 45 ? '#d29922' : '#f85149'
  return (
    <span style={{ fontWeight: 800, color, fontSize: '1.2rem' }}>
      {score}<span style={{ fontSize: '0.8rem', color: '#8b949e' }}>/100</span>
    </span>
  )
}

const T = {
  en: {
    title: '🌙 My Dashboard',
    signOut: 'Sign Out',
    newSurvey: 'Take a new survey',
    newSurveyDesc: 'Track how your sleep improves over time',
    noResults: 'No saved results yet',
    noResultsDesc: 'Your survey results will appear here once you complete a survey while logged in.',
    startSurvey: 'Start Survey →',
    pastResults: (n: number) => `Past Results (${n})`,
    view: 'View →',
    loading: 'Loading…',
    ageLabels: { under12: 'Under 12', under18: 'Teen 13–17', '18-25': '18–25', '26-40': '26–40', '41plus': '41+' } as Record<string, string>,
    dateLocale: 'en-GB',
  },
  hr: {
    title: '🌙 Moja nadzorna ploča',
    signOut: 'Odjava',
    newSurvey: 'Ispuni novi upitnik',
    newSurveyDesc: 'Prati kako se tvoj san poboljšava s vremenom',
    noResults: 'Još nema spremljenih rezultata',
    noResultsDesc: 'Tvoji rezultati upitnika pojavit će se ovdje kada ispuniš upitnik dok si prijavljen.',
    startSurvey: 'Počni upitnik →',
    pastResults: (n: number) => `Prošli rezultati (${n})`,
    view: 'Pregledaj →',
    loading: 'Učitavanje…',
    ageLabels: { under12: 'Ispod 12', under18: 'Tinejdžer 13–17', '18-25': '18–25', '26-40': '26–40', '41plus': '41+' } as Record<string, string>,
    dateLocale: 'hr-HR',
  },
}

interface DashboardContentProps {
  userEmail: string
  results: SurveyResult[]
}

export default function DashboardContent({ userEmail, results }: DashboardContentProps) {
  const { language } = useLanguage()
  const t = T[language as keyof typeof T] || T.en

  return (
    <main style={{ position: 'relative', zIndex: 10, maxWidth: 680, margin: '0 auto', padding: '32px 16px 64px' }}>

      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
              {t.title}
            </h1>
            <p style={{ color: '#8b949e', fontSize: '0.85rem', margin: 0 }}>{userEmail}</p>
          </div>
          <form action="/api/auth/signout" method="post">
            <button type="submit"
              style={{ padding: '8px 16px', background: '#161b22', border: '1px solid #2a3441', borderRadius: 8, color: '#8b949e', fontSize: '0.82rem', cursor: 'pointer' }}>
              {t.signOut}
            </button>
          </form>
        </div>
      </div>

      {/* Take new survey CTA */}
      <Link href="/survey"
        style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', background: 'rgba(107,140,255,0.1)', border: '1px solid rgba(107,140,255,0.25)', borderRadius: 12, textDecoration: 'none', marginBottom: 24 }}>
        <span style={{ fontSize: '1.5rem' }}>✨</span>
        <div>
          <div style={{ fontWeight: 700, color: '#e6edf3', fontSize: '0.9rem' }}>{t.newSurvey}</div>
          <div style={{ fontSize: '0.78rem', color: '#8b949e', marginTop: 2 }}>{t.newSurveyDesc}</div>
        </div>
        <span style={{ marginLeft: 'auto', color: '#6b8cff', fontSize: '1rem' }}>→</span>
      </Link>

      {/* Results list */}
      {results.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', background: '#161b22', border: '1px solid #2a3441', borderRadius: 14 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📊</div>
          <h3 style={{ color: '#e6edf3', margin: '0 0 8px' }}>{t.noResults}</h3>
          <p style={{ color: '#8b949e', fontSize: '0.85rem', margin: '0 0 20px' }}>
            {t.noResultsDesc}
          </p>
          <Link href="/survey"
            style={{ background: 'linear-gradient(135deg,#6b8cff,#a78bfa)', color: '#fff', padding: '11px 24px', borderRadius: 9, textDecoration: 'none', fontWeight: 700, fontSize: '0.9rem' }}>
            {t.startSurvey}
          </Link>
        </div>
      ) : (
        <div>
          <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#8b949e', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
            {t.pastResults(results.length)}
          </div>
          {results.map((result) => {
            const date = result.created_at ? new Date(result.created_at).toLocaleDateString(t.dateLocale, { day: 'numeric', month: 'short', year: 'numeric' }) : (language === 'hr' ? 'Nepoznat datum' : 'Unknown date')
            const ageLabel = t.ageLabels[result.answers?.age] || ''
            return (
              <div key={result.id} style={{ background: '#161b22', border: '1px solid #2a3441', borderRadius: 12, padding: '18px 20px', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <ScoreBadge score={result.score} />
                    {result.is_pro && (
                      <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#6b8cff', background: 'rgba(107,140,255,0.15)', border: '1px solid rgba(107,140,255,0.3)', borderRadius: 4, padding: '2px 7px' }}>
                        ⭐ PRO
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#c9d1d9', marginBottom: 2 }}>{result.insomnia_type}</div>
                  <div style={{ fontSize: '0.76rem', color: '#8b949e' }}>{date}{ageLabel && ` · ${ageLabel}`}</div>
                </div>
                <Link href={`/results?saved=${result.id}`}
                  style={{ fontSize: '0.82rem', color: '#6b8cff', background: 'rgba(107,140,255,0.1)', border: '1px solid rgba(107,140,255,0.25)', padding: '8px 14px', borderRadius: 8, textDecoration: 'none', fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {t.view}
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
