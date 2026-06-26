import { useState } from 'react'
import { scoreColor } from '../lib/helpers.js'

export function Help({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <span className="helpwrap">
      <button className="helpbtn" onClick={() => setOpen(o => !o)} aria-label="What's this?">?</button>
      {open && <span className="helppop" onClick={() => setOpen(false)}>{text}</span>}
    </span>
  )
}

export function Section({ n, title, help, children }) {
  return (
    <section className="qsection">
      <div className="qhead">
        <span className="qn">{n}</span>
        <h2>{title}</h2>
        {help && <Help text={help} />}
      </div>
      {children}
    </section>
  )
}

export function Move({ mv, small }) {
  const cls = 'move' + (small ? ' sm' : '')
  if (!mv || mv.dir === 'new')  return <span className={cls + ' new'}>★ new</span>
  if (mv.dir === 'up')          return <span className={cls + ' up'}>▲ {mv.by}</span>
  if (mv.dir === 'down')        return <span className={cls + ' down'}>▼ {mv.by}</span>
  return <span className={cls + ' same'}>→</span>
}

export function Sel({ v, set, opts, ph }) {
  return (
    <select className="filtsel" value={v} onChange={e => set(e.target.value)}>
      <option value="">{ph}</option>
      {opts.map(o => <option key={o} value={o}>{o}</option>)}
    </select>
  )
}

export function Kpi({ label, value, tint }) {
  return (
    <div className="kpi">
      <div className="kpival" style={tint ? { color: tint } : {}}>{value}</div>
      <div className="kpilbl">{label}</div>
    </div>
  )
}

export function Panel({ title, sub, children, wide }) {
  return (
    <div className={'panel' + (wide ? ' wide' : '')}>
      <div className="panelhead"><h3>{title}</h3><span>{sub}</span></div>
      <div className="panelbody">{children}</div>
    </div>
  )
}

export function AttrBar({ a, avg, n }) {
  return (
    <div className="abar">
      <span className="abarlbl">{a}</span>
      <div className="abartrack">
        <div className="abarfill" style={{
          width:      (Math.abs(avg) / 2 * 50) + '%',
          marginLeft: avg < 0 ? (50 - Math.abs(avg) / 2 * 50) + '%' : '50%',
          background: scoreColor(avg),
        }} />
        <div className="abarmid" />
      </div>
      <span className="abarval" style={{ color: scoreColor(avg) }}>{avg > 0 ? '+' : ''}{avg.toFixed(1)}</span>
    </div>
  )
}

export function Empty() {
  return <div className="emptytiny">No dots match these filters yet.</div>
}
