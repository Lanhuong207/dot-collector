import { useState } from 'react'
import { monthOf, weekKey, recentWeeks } from '../lib/helpers.js'
import { Move } from './UI.jsx'

export default function Cards({ dots }) {
  const months = [...new Set(dots.map(d => d.month))].sort().reverse()
  const [month, setMonth] = useState(months[0] || monthOf(new Date().toISOString().slice(0, 10)))

  const scoreBoard = (subset) => {
    const by = {}
    for (const d of subset) {
      if (!by[d.empId]) by[d.empId] = { empId: d.empId, nick: d.empNick, pos: d.pos, points: 0, count: 0 }
      by[d.empId].points += d.score
      by[d.empId].count  += 1
    }
    return Object.values(by).sort((a, b) => b.points - a.points || b.count - a.count)
  }

  const monthDots = dots.filter(d => d.month === month)
  const board     = scoreBoard(monthDots).filter(r => r.points > 0)
  const rankMap   = {}
  board.forEach((r, i) => { rankMap[r.empId] = i + 1 })

  const { thisWeek, lastWeek } = recentWeeks(monthDots)
  const rankAt = (wk) => {
    if (!wk) return {}
    const b = scoreBoard(monthDots.filter(d => weekKey(d.date) === wk)).filter(r => r.points > 0)
    const m = {}; b.forEach((r, i) => { m[r.empId] = i + 1 }); return m
  }
  const cur  = rankAt(thisWeek)
  const prev = rankAt(lastWeek)
  const movement = (empId) => {
    const c = cur[empId], p = prev[empId]
    if (c == null || p == null) return { dir: 'new' }
    if (c < p) return { dir: 'up',   by: p - c }
    if (c > p) return { dir: 'down', by: c - p }
    return { dir: 'same' }
  }

  const podium = board.slice(0, 3)
  const rest   = board.slice(3)
  const order  = [1, 0, 2]

  return (
    <div className="screen">
      <div className="screenhead">
        <h1>Leaderboard</h1>
        <p className="lede">Top performers this month by dots earned. Arrows show weekly movement. The month's number one wins the prize. 🎁</p>
      </div>

      <div className="lbmonthbar">
        <select className="filtsel big" value={month} onChange={e => setMonth(e.target.value)}>
          {(months.length ? months : [month]).map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <span className="lbcount">{monthDots.length} dots this month</span>
      </div>

      {podium.length === 0 ? (
        <div className="bigempty">No one has a positive score yet this month. As people earn positive dots, the top three appear here.</div>
      ) : (
        <>
          <div className="podium">
            {order.map(idx => {
              const p = podium[idx]
              if (!p) return <div key={idx} className="podslot empty" />
              const place = idx + 1
              const mv    = movement(p.empId)
              return (
                <div key={p.empId} className={'podslot place' + place}>
                  <div className="medal">{place === 1 ? '🥇' : place === 2 ? '🥈' : '🥉'}</div>
                  <div className="podavatar">{p.nick.slice(0, 1)}</div>
                  <div className="podname">{p.nick}</div>
                  <div className="podpos">{p.pos}</div>
                  <div className="podpoints">{p.points > 0 ? '+' : ''}{p.points}</div>
                  <div className="podsub">{p.count} dot{p.count !== 1 ? 's' : ''}</div>
                  <Move mv={mv} />
                  <div className="podbar" style={{ height: place === 1 ? 70 : place === 2 ? 50 : 38 }}>{place}</div>
                </div>
              )
            })}
          </div>

          {podium[0] && (
            <div className="prizebanner">
              <span className="prizeicon">🎁</span>
              <div>
                <div className="prizelead">On track to win the month</div>
                <div className="prizename">{podium[0].nick} — {podium[0].points > 0 ? '+' : ''}{podium[0].points} points</div>
              </div>
            </div>
          )}

          {rest.length > 0 && (
            <div className="lbrest">
              <div className="lbresthead">The chasing pack</div>
              {rest.map(r => {
                const mv = movement(r.empId)
                return (
                  <div key={r.empId} className="lbrow">
                    <span className="lbrank">{rankMap[r.empId]}</span>
                    <span className="lbavatar">{r.nick.slice(0, 1)}</span>
                    <span className="lbname">{r.nick}</span>
                    <span className="lbpos">{r.pos}</span>
                    <Move mv={mv} small />
                    <span className="lbpoints">{r.points > 0 ? '+' : ''}{r.points}</span>
                  </div>
                )
              })}
            </div>
          )}

          <p className="lbnote">Points = sum of dot scores this month. Weekly arrows compare this week's standing with last week's. Individual scorecards stay private — only the ranking is shown here.</p>
        </>
      )}
    </div>
  )
}
