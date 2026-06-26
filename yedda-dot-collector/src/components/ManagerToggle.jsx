import { useState } from 'react'

const MANAGER_CODE = 'yedda'

export default function ManagerToggle({ isManager, setIsManager }) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [err,  setErr]  = useState(false)

  const attempt = () => {
    if (code.trim().toLowerCase() === MANAGER_CODE) {
      setIsManager(true); setOpen(false); setCode('')
    } else {
      setErr(true)
    }
  }

  if (isManager) {
    return (
      <button className="mgrbtn on" onClick={() => setIsManager(false)} title="Switch back to employee view">
        <span className="mgrdot" /> Manager
      </button>
    )
  }

  return (
    <div className="mgrwrap">
      <button className="mgrbtn" onClick={() => setOpen(o => !o)}>Manager view</button>
      {open && (
        <div className="mgrpop">
          <label>Manager access code</label>
          <input
            autoFocus
            type="password"
            value={code}
            className={err ? 'bad' : ''}
            onChange={e => { setCode(e.target.value); setErr(false) }}
            onKeyDown={e => { if (e.key === 'Enter') attempt() }}
            placeholder="Enter code"
          />
          {err && <div className="mgrerr">Wrong code. Ask leadership for access.</div>}
          <button className="btn primary sm" onClick={attempt}>Unlock Dashboard & Review</button>
          <p className="mgrhint">Dashboard and Review are for managers. Everyone can add dots and view the Ranking.</p>
        </div>
      )}
    </div>
  )
}
