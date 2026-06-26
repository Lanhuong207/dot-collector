import { useState } from 'react'
import { SEED } from '../lib/seed.js'
import { aggregate, empStats, scoreColor, monthOf } from '../lib/helpers.js'
import { Sel, Kpi, Panel, AttrBar, Empty } from './UI.jsx'

export default function Dashboard({ dots }) {
  const [filt, setFilt] = useState({ group: '', attribute: '', rater: '', month: '' })

  const groups  = [...new Set(SEED.employees.map(e => e.group))]
  const months  = [...new Set(dots.map(d => d.month))].sort().reverse()
  const raters  = [...new Set(dots.map(d => d.rater))].sort()

  const fdots = dots.filter(d =>
    (!filt.group     || d.group     === filt.group) &&
    (!filt.attribute || d.attribute === filt.attribute) &&
    (!filt.rater     || d.rater     === filt.rater) &&
    (!filt.month     || d.month     === filt.month)
  )

  const byEmp  = aggregate(fdots)
  const empAgg = SEED.employees.map(e => {
    const ed = byEmp[e.id] || []
    const st = empStats(ed)
    return { e, n: ed.length, avg: st ? st.avg : null, trend: st ? st.trend : 0 }
  }).filter(x => x.n > 0)

  const attrRoll = {}
  for (const d of fdots) {
    if (!attrRoll[d.attribute]) attrRoll[d.attribute] = []
    attrRoll[d.attribute].push(d.score)
  }
  const attrStats = Object.entries(attrRoll).map(([a, arr]) => ({
    a, avg: arr.reduce((x, y) => x + y, 0) / arr.length, n: arr.length,
  }))
  const topStrengths   = [...attrStats].sort((a, b) => b.avg - a.avg).slice(0, 5)
  const topWeak        = [...attrStats].sort((a, b) => a.avg - b.avg).slice(0, 5)
  const topPerformers  = [...empAgg].sort((a, b) => b.avg - a.avg).slice(0, 6)
  const improving      = [...empAgg].filter(x => x.n >= 4).sort((a, b) => b.trend - a.trend).slice(0, 5)
  const coaching       = [...empAgg].filter(x => x.avg < 0 || x.trend < -0.4).sort((a, b) => a.avg - b.avg).slice(0, 6)

  const groupCmp = groups.map(g => {
    const gd = fdots.filter(d => d.group === g)
    return { g, n: gd.length, avg: gd.length ? gd.reduce((x, d) => x + d.score, 0) / gd.length : null }
  })

  const monthAct = {}
  for (const d of dots) monthAct[d.month] = (monthAct[d.month] || 0) + 1
  const monthSeries = Object.entries(monthAct).sort((a, b) => a[0].localeCompare(b[0]))

  const hasFilters = filt.group || filt.attribute || filt.rater || filt.month

  return (
    <div className="screen">
      <div className="screenhead">
        <h1>Dashboard</h1>
        <p className="lede">Who is strong at what, who needs support — across {dots.length} dots.</p>
      </div>

      <div className="filterbar">
        <Sel v={filt.group}     set={v => setFilt({ ...filt, group: v })}     opts={groups}                        ph="All teams" />
        <Sel v={filt.attribute} set={v => setFilt({ ...filt, attribute: v })} opts={SEED.attributes.map(a => a.name)} ph="All attributes" />
        <Sel v={filt.rater}     set={v => setFilt({ ...filt, rater: v })}     opts={raters}                        ph="All raters" />
        <Sel v={filt.month}     set={v => setFilt({ ...filt, month: v })}     opts={months}                        ph="All months" />
        {hasFilters && <button className="clearf" onClick={() => setFilt({ group: '', attribute: '', rater: '', month: '' })}>Clear</button>}
      </div>

      <div className="kpis">
        <Kpi label="Dots (filtered)"  value={fdots.length} />
        <Kpi label="People with dots" value={empAgg.length} />
        <Kpi
          label="Avg score"
          value={fdots.length ? (fdots.reduce((x, d) => x + d.score, 0) / fdots.length).toFixed(2) : '—'}
          tint={fdots.length ? scoreColor(fdots.reduce((x, d) => x + d.score, 0) / fdots.length) : null}
        />
        <Kpi label="Coaching flags" value={coaching.length} tint="var(--neg1)" />
      </div>

      <div className="dashgrid">
        <Panel title="Company strengths" sub="Highest-rated attributes">
          {topStrengths.length ? topStrengths.map(s => <AttrBar key={s.a} {...s} />) : <Empty />}
        </Panel>
        <Panel title="Company constraints" sub="Lowest-rated attributes">
          {topWeak.length ? topWeak.map(s => <AttrBar key={s.a} {...s} />) : <Empty />}
        </Panel>

        <Panel title="Top performers" sub="By average dot score">
          {topPerformers.length ? topPerformers.map(({ e, avg, n }) => (
            <div key={e.id + e.pos} className="lrow">
              <span className="lnick">{e.nick}</span>
              <span className="lpos">{e.pos}</span>
              <span className="lval" style={{ color: scoreColor(avg) }}>{avg > 0 ? '+' : ''}{avg.toFixed(2)}</span>
            </div>
          )) : <Empty />}
        </Panel>

        <Panel title="Improving fastest" sub="Recent vs early dots">
          {improving.length ? improving.map(({ e, trend }) => (
            <div key={e.id + e.pos} className="lrow">
              <span className="lnick">{e.nick}</span>
              <span className="lpos">{e.pos}</span>
              <span className="lval up">▲ {trend.toFixed(2)}</span>
            </div>
          )) : <div className="emptytiny">Needs 4+ dots per person to show a trend.</div>}
        </Panel>

        <Panel title="Needs coaching" sub="Low average or declining">
          {coaching.length ? coaching.map(({ e, avg, trend }) => (
            <div key={e.id + e.pos} className="lrow">
              <span className="lnick">{e.nick}</span>
              <span className="lpos">{e.pos}</span>
              <span className="lval" style={{ color: scoreColor(avg) }}>
                {avg > 0 ? '+' : ''}{avg.toFixed(2)}{trend < -0.4 ? ' ▼' : ''}
              </span>
            </div>
          )) : <div className="emptytiny">No one flagged — healthy signal.</div>}
        </Panel>

        <Panel title="Team comparison" sub="Average score by group">
          {groupCmp.map(({ g, avg, n }) => (
            <div key={g} className="lrow">
              <span className="lnick">{g}</span>
              <span className="lpos">{n} dots</span>
              <span className="lval" style={{ color: avg === null ? 'var(--muted)' : scoreColor(avg) }}>
                {avg === null ? '—' : (avg > 0 ? '+' : '') + avg.toFixed(2)}
              </span>
            </div>
          ))}
        </Panel>

        <Panel title="Monthly activity" sub="Dots collected per month" wide>
          {monthSeries.length ? (
            <div className="actbars">
              {monthSeries.map(([m, c]) => {
                const max = Math.max(...monthSeries.map(x => x[1]))
                return (
                  <div key={m} className="actcol">
                    <div className="actbar" style={{ height: (c / max * 90 + 10) + 'px' }}><span>{c}</span></div>
                    <div className="actlbl">{m.slice(2)}</div>
                  </div>
                )
              })}
            </div>
          ) : <Empty />}
        </Panel>
      </div>
    </div>
  )
}
