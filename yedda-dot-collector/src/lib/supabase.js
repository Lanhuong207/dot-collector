import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl || '', supabaseKey || '')

export const isConfigured = Boolean(supabaseUrl && supabaseKey)

// ── Mapping ────────────────────────────────────────────────────────────────
// The app uses camelCase; the DB uses snake_case.
// 'group' is a SQL reserved word, so we store it as 'team'.

export function toRow(dot) {
  return {
    id:        dot.id,
    date:      dot.date,
    emp_id:    dot.empId,
    emp_nick:  dot.empNick,
    emp_full:  dot.empFull,
    pos:       dot.pos,
    team:      dot.group,
    rater:     dot.rater,
    attribute: dot.attribute || 'Overall',
    score:     dot.score,
    evidence:  dot.evidence,
    context:   dot.context || '',
    is_fact:   dot.isFact,
    month:     dot.month,
    ts:        dot.ts,
  }
}

export function fromRow(row) {
  return {
    id:        row.id,
    date:      row.date,
    empId:     row.emp_id,
    empNick:   row.emp_nick,
    empFull:   row.emp_full,
    pos:       row.pos,
    group:     row.team,
    rater:     row.rater,
    attribute: row.attribute,
    score:     row.score,
    evidence:  row.evidence,
    context:   row.context,
    isFact:    row.is_fact,
    month:     row.month,
    ts:        row.ts,
  }
}

// ── API ────────────────────────────────────────────────────────────────────

export async function fetchDots() {
  const { data, error } = await supabase
    .from('dots')
    .select('*')
    .order('ts', { ascending: true })
  if (error) { console.error('fetchDots:', error); return [] }
  return (data || []).map(fromRow)
}

export async function insertDot(dot) {
  const { error } = await supabase.from('dots').insert(toRow(dot))
  if (error) throw error
}
