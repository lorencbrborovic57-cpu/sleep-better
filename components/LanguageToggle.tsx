'use client'
import { useLanguage } from '@/lib/language-context'

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage()
  return (
    <div style={{
      position: 'fixed', top: 16, right: 16, zIndex: 1000,
      display: 'flex', gap: 4,
      background: '#161b22',
      border: '1px solid #2a3441',
      borderRadius: 8,
      padding: 4,
    }}>
      {(['en', 'hr'] as const).map(l => (
        <button key={l} onClick={() => setLang(l)}
          style={{
            padding: '6px 12px',
            borderRadius: 6,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 700,
            fontSize: '0.8rem',
            background: lang === l ? 'linear-gradient(135deg,#6b8cff,#a78bfa)' : 'transparent',
            color: lang === l ? '#fff' : '#8b949e',
            transition: 'all 0.2s',
          }}>
          {l === 'en' ? '🇬🇧 EN' : '🇭🇷 HR'}
        </button>
      ))}
    </div>
  )
}
