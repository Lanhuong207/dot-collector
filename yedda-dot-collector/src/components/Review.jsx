import { useState } from 'react'
import { SEED } from '../lib/seed.js'
import { aggregate, empStats, scoreColor, monthOf } from '../lib/helpers.js'

export default function Review({ dots, raters }) {
  const months = [...new Set(dots.map(d => d.month))].sort().reverse()
  const [month, setMonth] = useState(months[0] || monthOf(new Date().toISOString().slice(0, 10)))

  const md    = dots.filter(d => d.month === month)
  const byEmp = aggregate(md)

  const rows = SEED.employees.map(e => {
    const ed = byEmp[e.id] || []
    const st = empStats(ed)
    return { e, ed, st }
  }).filter(r => r.ed.length > 0)

  const lowOrDeclining = rows.filter(r => r.st.avg < 0 || r.st.trend < -0.4).sort((a, b) => a.st.avg - b.st.avg)
  const highPotential  = rows.filter(r => r.st.avg >= 1).sort((a, b) => b.st.avg - a.st.avg)

  const WINNER_MIN_DOTS = 3
  const eligible = rows.filter(r => r.ed.length >= WINNER_MIN_DOTS)
  const ranked   = [...(eligible.length ? eligible : rows)].sort((a, b) => b.st.avg - a.st.avg || b.ed.length - a.ed.length)
  const winner    = ranked[0] || null
  const runnersUp = ranked.slice(1, 3)

  const attrLeads = {}
  for (const r of rows) {
    for (const a of r.st.attrAvgs) {
      if (a.avg >= 1) {
        if (!attrLeads[a.attribute] || a.avg > attrLeads[a.attribute].avg)
          attrLeads[a.attribute] = { nick: r.e.nick, pos: r.e.pos, avg: a.avg }
      }
    }
  }

  const coachingAction = (st) => {
    if (st.weaknesses.length) return 'Coach on ' + st.weaknesses[0].attribute + '; set one concrete target in next 1:1.'
    if (st.trend < -0.4)      return 'Check workload / blockers — recent scores dropping.'
    return 'Maintain; give a stretch task on top strength.'
  }

  return (
    <div className="screen">
      <div className="screenhead">
        <h1>Monthly review</h1>
        <p className="lede">A 30-minute leadership read: who to back, who to support, who should lead what.</p>
      </div>

      <div className="reviewbar">
        <select className="filtsel big" value={month} onChange={e => setMonth(e.target.value)}>
          {(months.length ? months : [month]).map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <div className="reviewstat">{md.length} dots · {rows.length} people observed</div>
      </div>

      {rows.length === 0 ? (
        <div className="bigempty">No dots recorded for {month}. Add dots in the Add tab — managers, aim for 3–5 per week.</div>
      ) : (
        <>
          {winner && (
            <div className="winnercard">
              <div className="winnerleft">
                <div className="winnerbadge">🏆</div>
                <div>
                  <div className="winnerlabel">Winner of the month · {month}</div>
                  <div className="winnername">{winner.e.nick} <span>{winner.e.full}</span></div>
                  <div className="winnerpos">{winner.e.pos} · {winner.e.group}</div>
                </div>
              </div>
              <div className="winnerright">
                <div className="winnerscore" style={{ color: scoreColor(winner.st.avg) }}>+{winner.st.avg.toFixed(2)}</div>
                <div className="winnermeta">avg over {winner.ed.length} dots</div>
                {winner.st.strengths.length > 0 && (
                  <div className="winnerstrength">Strongest: {winner.st.strengths.slice(0, 2).map(s => s.attribute).join(', ')}</div>
                )}
              </div>
              {runnersUp.length > 0 && (
                <div className="winnerrunners">
                  <span className="runnerlbl">Runners-up</span>
                  {runnersUp.map(r => (
                    <span key={r.e.id + r.e.pos} className="runnerchip">
                      {r.e.nick} <b style={{ color: scoreColor(r.st.avg) }}>+{r.st.avg.toFixed(2)}</b>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="revsplit">
            <div className="revcard flag">
              <div className="revcardhead"><h3>Needs attention</h3><span>Low average or declining this month</span></div>
              {lowOrDeclining.length ? lowOrDeclining.map(r => (
                <div key={r.e.id + r.e.pos} className="revrow">
                  <div className="revname">{r.e.nick} <span>{r.e.pos}</span></div>
                  <div className="revscore" style={{ color: scoreColor(r.st.avg) }}>{r.st.avg > 0 ? '+' : ''}{r.st.avg.toFixed(2)} {r.st.trend < -0.4 && '▼'}</div>
                  <div className="revaction">{coachingAction(r.st)}</div>
                </div>
              )) : <div className="emptytiny">No one flagged this month.</div>}
            </div>

            <div className="revcard pot">
              <div className="revcardhead"><h3>High potential</h3><span>Strong signal — back them</span></div>
              {highPotential.length ? highPotential.map(r => (
                <div key={r.e.id + r.e.pos} className="revrow">
                  <div className="revname">{r.e.nick} <span>{r.e.pos}</span></div>
                  <div className="revscore" style={{ color: scoreColor(r.st.avg) }}>+{r.st.avg.toFixed(2)}</div>
                  <div className="revaction">Strong at {r.st.strengths.map(s => s.attribute).slice(0, 2).join(', ')}. Give a leadership stretch.</div>
                </div>
              )) : <div className="emptytiny">No standout averages yet — keep collecting.</div>}
            </div>
          </div>

          <div className="leadspanel">
            <div className="revcardhead"><h3>Who should lead what</h3><span>Best-evidenced person per capability this month</span></div>
            <div className="leadsgrid">
              {Object.entries(attrLeads).sort((a, b) => b[1].avg - a[1].avg).map(([attr, l]) => (
                <div key={attr} className="leadtile">
                  <div className="leadattr">{attr}</div>
                  <div className="leadwho">{l.nick} <span style={{ color: scoreColor(l.avg) }}>+{l.avg.toFixed(1)}</span></div>
                  <div className="leadpos">{l.pos}</div>
                </div>
              ))}
              {Object.keys(attrLeads).length === 0 && <div className="emptytiny">No clear leads yet (need +1 or higher on an attribute).</div>}
            </div>
          </div>

          <RaterPanel raters={raters} dots={md} />
        </>
      )}
    </div>
  )
}

function RaterPanel({ raters, dots }) {
  const counts = {}
  for (const d of dots) counts[d.rater] = (counts[d.rater] || 0) + 1
  const list = Object.entries(counts).sort((a, b) => b[1] - a[1])

  return (
    <div className="raterpanel">
      <div className="revcardhead"><h3>Rater activity & credibility</h3><span>Volume and fact-vs-opinion mix</span></div>
      <div className="ratergrid">
        {list.map(([name, c]) => {
          const rater  = raters.find(r => r.name === name) || { withEvidence: c }
          const opPct  = Math.round((1 - rater.withEvidence / c) * 100)
          return (
            <div key={name} className="ratertile">
              <div className="ratername">{name}</div>
              <div className="raterstat">{c} dots · {opPct}% opinion</div>
              <div className="raterbar"><div className="raterbarfill" style={{ width: (100 - opPct) + '%' }} /></div>
              <div className="ratersub">{100 - opPct}% backed as observed fact</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
