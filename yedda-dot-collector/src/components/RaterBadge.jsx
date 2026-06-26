import { useState } from 'react'

export default function RaterBadge({ me, onSignOut }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="raterbadge">
      <button className="ridentity" onClick={() => setOpen(o => !o)}>
        <span className="ravatar">{(me || '?').slice(0, 1).toUpperCase()}</span>
        <span className="rtext">{me}</span>
      </button>
      {open && (
        <div className="rpop">
          <div className="rpopname">Signed in as <b>{me}</b></div>
          <button className="btn ghost sm" onClick={() => { setOpen(false); onSignOut() }}>Sign out</button>
        </div>
      )}
    </div>
  )
}
