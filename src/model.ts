// The dialing model: the numbers, types, seed data and pure helpers the page is built on. No React in here.

// ─── Constants ───────────────────────────────────────────────────────────────

export const BASELINE_DIALS  = 152
export const CURRENT_DIALS   = 145
export const CURRENT_FCR     = 3.2   // % — live reading, used in status bar

// FCR baseline per segment — reflects expected call quality when targeting that group
export const SEGMENT_FCR: Record<string, number> = {
  '':                          3.2,  // no targeting — matches live reading
  'High-value renewals':       2.6,  // engaged, easy to reach, low failed connection rate
  'Expiring this month':       3.0,  // motivated but not always reachable
  'Re-engagement — 90 day':   4.1,  // cold, lower answer rates
  'New leads — Q4':            3.8,  // mixed quality, newer numbers
  'Lapsed accounts':           4.4,  // hardest to reach, highest failed connection rate
  'Win-back — 6 month':        3.5,  // moderate — some re-engagement traction
}

export const REALIZED_DIALS  = 142   // simulated realized — just above floor at tolerance=10
export const REALIZED_FCR    = 3.8   // simulated realized — healthy but closer to threshold

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ControlState {
  multiplier:        number
  capacitySafety:    number
  priorityGroup:     string
  priorityTtl:       number
  fcrWarnThreshold:  number
  fcrPauseThreshold: number
}

export interface ChangeEntry {
  id:          string
  when:        Date
  diff:        string
  author:      string
  // Only the levers this change touched: their values before and after. Other
  // levers are left alone. Entries with no lever change (stop, resume) have neither.
  before?:     Partial<ControlState>
  after?:      Partial<ControlState>
  // A rollback entry points at the change it took back; a re-apply entry points
  // at the rollback it reversed. The badges and buttons are worked out from these.
  isRollback:  boolean
  rollbackOf?: string
  reapplyOf?:  string
}

// ─── Seed data ────────────────────────────────────────────────────────────────
// The seeded log entries below must end at these values, so the log and the
// levers agree when the page loads.

export const INITIAL: ControlState = {
  multiplier:        1.0,
  capacitySafety:    2,
  priorityGroup:     '',
  priorityTtl:       120,
  fcrWarnThreshold:  4,
  fcrPauseThreshold: 5,
}

export const SEED_CHANGES: ChangeEntry[] = [
  {
    id:         'change_1',
    when:       new Date('2025-11-26T10:49:00'),
    diff:       'Dial speed: 1.2 → 1.0',
    author:     'T. Okafor',
    before:     { multiplier: 1.2 },
    after:      { multiplier: 1.0 },
    isRollback: false,
  },
  {
    id:         'change_2',
    when:       new Date('2025-11-26T09:49:00'),
    diff:       'Protect against overdialing: 3 → 2',
    author:     'T. Okafor',
    before:     { capacitySafety: 3 },
    after:      { capacitySafety: 2 },
    isRollback: false,
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function fmtDate(d: Date) {
  return d.toLocaleString('en-US', {
    month:   'numeric',
    day:     'numeric',
    year:    'numeric',
    hour:    'numeric',
    minute:  '2-digit',
    hour12:  true,
  })
}

export function calcProjected(controls: ControlState, tolerance: number, baseFcr: number, baseDials: number) {
  // FCR rises slowly at low multipliers, accelerates sharply above ~1.5×
  const fcrLift  = parseFloat((Math.pow(controls.multiplier - 1.0, 1.6) * 4.8).toFixed(1))
  const fcrProj  = parseFloat((baseFcr + fcrLift).toFixed(1))
  const dialsProj    = Math.round(baseDials * controls.multiplier)
  const dialsFloor   = Math.round((1 - tolerance / 100) * BASELINE_DIALS)
  const fcrOk        = fcrProj < controls.fcrPauseThreshold
  const throughputOk = dialsProj >= dialsFloor
  return { fcrProj, dialsProj, dialsFloor, fcrOk, throughputOk, overall: fcrOk && throughputOk }
}

/** Parses a lever's draft text. NaN unless it is plain digits (no sign, no exponent) within [min, max]. */
export function parseInRange(draft: string, min: number, max: number, whole = true): number {
  const text = draft.trim()
  if (!(whole ? /^\d+$/ : /^\d+(\.\d+)?$/).test(text)) return NaN
  const val = Number(text)
  return val >= min && val <= max ? val : NaN
}

export type RateStatus = 'ok' | 'warn' | 'critical'

/** Where a failed-connection rate stands against the warn and pause thresholds. Every dot and chip reads this. */
export function rateStatus(rate: number, warn: number, pause: number): RateStatus {
  return rate >= pause ? 'critical' : rate >= warn ? 'warn' : 'ok'
}

/** The dot colour class for a rate status. */
export const RATE_DOT: Record<RateStatus, string> = { ok: 'dot-green', warn: 'dot-amber', critical: 'dot-red' }

/** The current time in milliseconds. For event handlers and timers, never for rendering. */
export function timeNow(): number {
  return Date.now()
}

export function formatCountdown(s: number | null): string {
  if (s === null || s <= 0) return '0:00'
  const mins = Math.floor(s / 60)
  const secs = s % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// ─── Shared wording ───────────────────────────────────────────────────────────

// Hover note on anything that is locked while dialing is stopped.
export const LOCKED_NOTE = 'Controls are locked while dialing is paused.'
// Hover note on a rollback that would leave the warn threshold at or above the pause threshold.
export const THRESHOLD_ORDER_NOTE = 'This would put the warn threshold at or above the pause threshold. Change the other threshold first.'
