import { useState, useEffect, useMemo } from 'react'
import { supabase, fetchDots, insertDot, fromRow } from './lib/supabase.js'
import { todayISO } from './lib/helpers.js'
import SignIn from './components/SignIn.jsx'
import ManagerToggle from './components/ManagerToggle.jsx'
import RaterBadge from './components/RaterBadge.jsx'
import Entry from './components/Entry.jsx'
import Cards from './components/Cards.jsx'
import Dashboard from './components/Dashboard.jsx'
import Review from './components/Review.jsx'
import Setup from './components/Setup.jsx'

const ME_KEY = 'yedda_me_v1'

export default function App() {
  const [dots, setDots]       = useState([])
  const [loaded, setLoaded]   = useState(false)
  const [tab, setTab]         = useState('entry')
  const [me, setMe]           = useState('')
  const [isManager, setIsManager] = useState(false)
  const [toast, setToast]     = useState(null)

  // Rater credibility stats are computed from dots — no separate table needed
  const raters = useMemo(() => {
    const stats = {}
    for (const d of dots) {
      if (!stats[d.rater]) stats[d.rater] = { name: d.rater, count: 0, withEvidence: 0 }
      stats[d.rater].count++
      if (d.isFact) stats[d.rater].withEvidence++
    }
    return Object.values(stats)
  }, [dots])

  useEffect(() => {
    // Restore sign-in from localStorage
    try { const s = localStorage.getItem(ME_KEY); if (s) setMe(s) } catch {}

    // Load all dots from Supabase
    fetchDots().then(d => { setDots(d); setLoaded(true) })

    // Real-time: new dots from other devices appear on the leaderboard instantly
    const channel = supabase
      .channel('dots-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'dots' }, (payload) => {
        setDots(prev => {
          if (prev.find(d => d.id === payload.new.id)) return prev  // deduplicate optimistic update
          return [...prev, fromRow(payload.new)]
        })
      })
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const signIn = (name) => {
    const n = name.trim()
    setMe(n)
    try { localStorage.setItem(ME_KEY, n) } catch {}
  }
  const signOut = () => {
    setMe(''); setIsManager(false)
    try { localStorage.removeItem(ME_KEY) } catch {}
  }

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2800) }

  const addDot = async (dot) => {
    // Optimistic update for instant feedback
    setDots(prev => [...prev, dot])
    flash('Dot saved · ' + dot.empNick + ' · ' + (dot.score > 0 ? '+' : '') + dot.score)

    try {
      await insertDot(dot)
    } catch (err) {
      console.error('insertDot failed:', err)
      setDots(prev => prev.filter(d => d.id !== dot.id))
      flash('Error saving dot — please try again.')
    }
  }

  const allTabs = [
    { id: 'entry',  label: 'Add dot',   icon: '✦', manager: false },
    { id: 'cards',  label: 'Ranking',   icon: '🏆', manager: false },
    { id: 'dash',   label: 'Dashboard', icon: '◆', manager: true  },
    { id: 'review', label: 'Review',    icon: '◷', manager: true  },
    { id: 'setup',  label: 'Setup',     icon: '⚙', manager: true  },
  ]
  const tabs = allTabs.filter(t => !t.manager || isManager)

  useEffect(() => {
    if (!isManager && ['dash', 'review', 'setup'].includes(tab)) setTab('entry')
  }, [isManager])

  if (!loaded) return (
    <div className="app" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      <div style={{ color: 'var(--muted)', fontFamily: 'var(--body)' }}>Loading…</div>
    </div>
  )

  if (!me) return <div className="app"><SignIn onSignIn={signIn} /></div>

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="dotmark"><span /><span /><span /></div>
          <div>
            <div className="brandname">Dot Collector</div>
            <div className="brandsub">Yedda · evidence over opinion</div>
          </div>
        </div>
        <div className="topright">
          <ManagerToggle isManager={isManager} setIsManager={setIsManager} />
          <RaterBadge me={me} onSignOut={signOut} />
        </div>
      </header>

      <main className="main">
        {tab === 'entry'  && <Entry me={me} onAdd={addDot} dots={dots} />}
        {tab === 'cards'  && <Cards dots={dots} />}
        {tab === 'dash'   && isManager && <Dashboard dots={dots} />}
        {tab === 'review' && isManager && <Review dots={dots} raters={raters} />}
        {tab === 'setup'  && isManager && <Setup />}
      </main>

      <nav className="tabbar">
        {tabs.map(t => (
          <button key={t.id} className={'tab' + (tab === t.id ? ' on' : '')} onClick={() => setTab(t.id)}>
            <span className="ticon">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
