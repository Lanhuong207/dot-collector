import { useState, useMemo } from 'react'
import { SEED } from '../lib/seed.js'
import { todayISO, monthOf, EVIDENCE_MIN_CHARS, charCount, scoreColor, scoreBg } from '../lib/helpers.js'
import { Help, Section } from './UI.jsx'

const SCORES = [
  { v: 2,  label: 'Exceptional strength', short: '+2' },
  { v: 1,  label: 'Strong',               short: '+1' },
  { v: 0,  label: 'Neutral / unclear',    short:  '0' },
  { v: -1, label: 'Weakness',             short: '-1' },
  { v: -2, label: 'Serious weakness',     short: '-2' },
]

export default function Entry({ me, onAdd, dots }) {
  const [empId,    setEmpId]    = useState('')
  const [score,    setScore]    = useState(null)
  const [evidence, setEvidence] = useState('')
  const [isFact,   setIsFact]   = useState(true)
  const [date,     setDate]     = useState(todayISO())
  const [err,      setErr]      = useState('')
  const [search,   setSearch]   = useState('')
  const [openList, setOpenList] = useState(false)

  const emps     = SEED.employees
  const selected = emps.find(e => e.id + '|' + e.pos === empId)

  const nameCounts = useMemo(() => {
    const m = {}
    for (const e of emps) m[e.full] = (m[e.full] || 0) + 1
    return m
  }, [])

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return []
    return emps
      .map(e => {
        const hay = (e.nick + ' ' + e.full + ' ' + e.pos).toLowerCase()
        let rank = 99
        if (e.nick.toLowerCase() === q || e.full.toLowerCase() === q) rank = 0
        else if (e.nick.toLowerCase().startsWith(q) || e.full.toLowerCase().startsWith(q)) rank = 1
        else if (hay.includes(q)) rank = 2
        return { e, rank }
      })
      .filter(x => x.rank < 99)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, 8)
      .map(x => x.e)
  }, [search])

  const dupOfSelected = selected && nameCounts[selected.full] > 1
  const evChars = charCount(evidence)
  const myRecent = dots
    .filter(d => me && d.rater.toLowerCase() === me.toLowerCase())
    .slice(-3)
    .reverse()

  const pick = (e) => {
    setEmpId(e.id + '|' + e.pos)
    setSearch(e.full + ' (' + e.nick + ')')
    setOpenList(false)
  }
  const clearPick = () => { setEmpId(''); setSearch(''); setOpenList(false) }

  const submit = () => {
    if (!selected)              return setErr('Type a name and pick the person you\'re rating.')
    if (score === null)         return setErr('Pick a score from +2 to -2.')
    if (evChars < EVIDENCE_MIN_CHARS) return setErr('A little more detail, please — tell us what made you give this dot (' + evChars + '/' + EVIDENCE_MIN_CHARS + ' characters).')
    setErr('')
    onAdd({
      id:       'dot_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      date,
      empId:    selected.id,
      empNick:  selected.nick,
      empFull:  selected.full,
      pos:      selected.pos,
      group:    selected.group,
      rater:    me.trim(),
      attribute:'Overall',
      score,
      evidence: evidence.trim(),
      context:  '',
      isFact,
      month:    monthOf(date),
      ts:       Date.now(),
    })
    clearPick(); setScore(null); setEvidence(''); setIsFact(true)
  }

  const ambiguous = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q || selected) return []
    const exact = emps.filter(e => e.nick.toLowerCase() === q || e.full.toLowerCase() === q)
    return exact.length > 1 ? exact : []
  }, [search, selected])

  return (
    <div className="screen">
      <div className="screenhead">
        <h1>Add a dot
          <Help text="The dot system helps us understand each person's strengths, role fit and coaching priorities. Add a dot after a meaningful meeting, POC, client call, delivery review or internal project." />
        </h1>
      </div>

      <Section n="1" title="Who are you rating?">
        <div className="acwrap">
          <input
            className="searchbox"
            placeholder="Type a name, e.g. Marco"
            value={search}
            onChange={e => { setSearch(e.target.value); setEmpId(''); setOpenList(true) }}
            onFocus={() => setOpenList(true)}
          />
          {selected && <button className="acclear" onClick={clearPick} aria-label="Clear">×</button>}
          {openList && !selected && matches.length > 0 && (
            <div className="aclist">
              {matches.map(e => (
                <button key={e.id + '|' + e.pos} className="acitem" onClick={() => pick(e)}>
                  <span className="acname">{e.full} <span className="acnick">({e.nick})</span></span>
                  <span className="acrole">{e.pos} · {e.group}</span>
                </button>
              ))}
            </div>
          )}
          {openList && !selected && search.trim() && matches.length === 0 && (
            <div className="aclist"><div className="acempty">No match. Check spelling or try a nickname.</div></div>
          )}
        </div>

        {ambiguous.length > 1 && !selected && (
          <div className="ambig">
            <div className="ambighead">There are {ambiguous.length} people called "{search.trim()}". Which one?</div>
            {ambiguous.map(e => (
              <button key={e.id + '|' + e.pos} className="ambigitem" onClick={() => pick(e)}>
                <b>{e.full}</b> · {e.pos} · {e.group}
              </button>
            ))}
          </div>
        )}

        {selected && (
          <div className="pickedwho">
            Rating <b>{selected.nick}</b> · {selected.pos} · {selected.group}
            {dupOfSelected && <span className="dupnote"> (more than one {selected.nick} — you picked {selected.pos})</span>}
          </div>
        )}
      </Section>

      {selected && (
        <Section n="2" title="Score" help="-2 significant weakness · -1 weakness · 0 neutral/unknown · +1 strength · +2 exceptional.">
          <div className="scorerow">
            {SCORES.map(s => (
              <button
                key={s.v}
                className={'scorebtn' + (score === s.v ? ' on' : '')}
                style={score === s.v ? { borderColor: scoreColor(s.v), background: scoreBg(s.v) } : {}}
                onClick={() => setScore(s.v)}
              >
                <span className="snum" style={{ color: scoreColor(s.v) }}>{s.short}</span>
                <span className="slbl">{s.label}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {score !== null && selected && (
        <Section n="3" title="Evidence" help="What made you give this dot? One sentence is enough — what you saw and the effect it had.">
          <textarea
            className="evidence"
            rows={5}
            value={evidence}
            onChange={e => setEvidence(e.target.value)}
            placeholder='"Stayed calm when the client pushed back on pricing and turned it into a follow-up meeting."'
          />
          <div className={'wordcount' + (evChars >= EVIDENCE_MIN_CHARS ? ' ok' : '')}>
            {evChars} / {EVIDENCE_MIN_CHARS} characters {evChars >= EVIDENCE_MIN_CHARS ? '✓' : ''}
          </div>
          <div className="factrow">
            <span className="factlabel">This dot is:</span>
            <button className={'facttoggle' + (isFact ? ' on' : '')} onClick={() => setIsFact(true)}>Observed fact</button>
            <button className={'facttoggle op' + (!isFact ? ' on' : '')} onClick={() => setIsFact(false)}>My opinion</button>
          </div>
          <div className="daterow">
            <label>Date</label>
            <input type="date" value={date} max={todayISO()} onChange={e => setDate(e.target.value)} />
          </div>
        </Section>
      )}

      {err && <div className="err">{err}</div>}

      <div className="submitbar">
        <button className="btn primary big" onClick={submit}>Save dot</button>
      </div>

      {myRecent.length > 0 && (
        <div className="recentblock">
          <div className="recenthead">Your recent dots</div>
          {myRecent.map(d => (
            <div key={d.id} className="recentrow">
              <span className="rdot" style={{ background: scoreColor(d.score), color: '#0b0f1a' }}>{d.score > 0 ? '+' : ''}{d.score}</span>
              <span className="rnick">{d.empNick}</span>
              <span className="rev">{d.evidence}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
