// The dialing page's document state and the only ways it can change.
// Everything that is a fact about the session lives here: the applied levers,
// the change log, whether dialing is stopped, and the last evaluation result.
// What a field shows while you type (a "draft") is NOT here; that stays in the page.
// No React and no clock in this file: every action carries the time it happened.
import { INITIAL, SEED_CHANGES, type ChangeEntry, type ControlState } from './model'

export type Stop = { reasonLabel: string; resumeAt: number }
export type Realized = { floor: number; pauseLimit: number }

export type DialingState = {
  controls: ControlState          // the levers as applied
  changes: ChangeEntry[]          // the change log, newest first
  nextId: number                  // number for the next log entry
  stop: Stop | null               // set while dialing is stopped
  realized: Realized | null       // the last evaluation window's result, with the limits it was judged against
  evalStartedAt: number           // when the current evaluation window opened
}

export type DialingAction =
  | { type: 'leversChanged'; patch: Partial<ControlState>; diff: string; at: number }
  | { type: 'rolledBack'; id: string; at: number }
  | { type: 'reapplied'; id: string; at: number }
  | { type: 'stopped'; resumeMinutes: number; reasonLabel: string; at: number }
  | { type: 'resumed'; note: string; at: number }
  | { type: 'evalClosed'; floor: number; at: number }

export function initialDialing(at: number): DialingState {
  return { controls: INITIAL, changes: SEED_CHANGES, nextId: 3, stop: null, realized: null, evalStartedAt: at }
}

// ─── Questions about the state ────────────────────────────────────────────────

/** True when every lever named in `values` is at that value right now. */
export function leversAre(controls: ControlState, values: Partial<ControlState>): boolean {
  return (Object.keys(values) as (keyof ControlState)[]).every(k => controls[k] === values[k])
}

/** True when setting these levers would put the warn threshold at or above the pause threshold. */
export function wouldBreakThresholds(controls: ControlState, values: Partial<ControlState>): boolean {
  const next = { ...controls, ...values }
  return next.fcrWarnThreshold >= next.fcrPauseThreshold
}

/** The current values of just the levers named in `patch`. */
function valuesOf(controls: ControlState, patch: Partial<ControlState>): Partial<ControlState> {
  const keys = Object.keys(patch) as (keyof ControlState)[]
  return Object.fromEntries(keys.map(k => [k, controls[k]]))
}

/**
 * What the log's badges and buttons should show, worked out from the log and the levers:
 * - rolledBack: changes whose rollback still stands
 * - reapplied:  rollbacks that were later re-applied
 * - canRollback: a change whose levers still hold its values, and only the
 *   newest such change for each lever (the log is newest first, so the first
 *   match claims the lever; two entries can end on the same value, and without
 *   this the older one could be rolled back past the newer)
 * - canReapply: a rollback not yet re-applied, whose levers are still rolled back
 * - blocked: offered entries that cannot be used right now because the result
 *   would put the warn threshold at or above the pause threshold
 */
export function logStatus(changes: ChangeEntry[], controls: ControlState) {
  const reapplied = new Set(changes.filter(c => c.reapplyOf).map(c => c.reapplyOf!))
  const rolledBack = new Set(
    changes.filter(c => c.isRollback && c.rollbackOf && !reapplied.has(c.id)).map(c => c.rollbackOf!)
  )
  const canRollback = new Set<string>()
  const canReapply = new Set<string>()
  const claimed = new Set<string>()
  for (const c of changes) {
    if (!c.before || !c.after) continue
    if (c.isRollback) {
      if (!reapplied.has(c.id) && leversAre(controls, c.after)) canReapply.add(c.id)
      continue
    }
    if (c.reapplyOf || rolledBack.has(c.id) || !leversAre(controls, c.after)) continue
    // Every lever this entry touched is claimed, even when one was already
    // taken, so an older entry can never be rolled back past this one.
    const levers = Object.keys(c.after)
    const free = !levers.some(k => claimed.has(k))
    levers.forEach(k => claimed.add(k))
    if (free) canRollback.add(c.id)
  }
  const blocked = new Set(
    changes.filter(c => (canRollback.has(c.id) || canReapply.has(c.id)) && c.before && wouldBreakThresholds(controls, c.before)).map(c => c.id)
  )
  return { rolledBack, reapplied, canRollback, canReapply, blocked }
}

/**
 * The lever values a rollback of entry `id` would put back, or null if that
 * rollback is not allowed right now. THE one statement of the rollback rule:
 * the reducer applies exactly this, and the page asks it before touching a field.
 */
export function rollbackValues(state: DialingState, id: string): Partial<ControlState> | null {
  const entry = state.changes.find(c => c.id === id)
  if (!entry?.before || !entry.after) return null
  const log = logStatus(state.changes, state.controls)
  if (state.stop || !log.canRollback.has(id) || log.blocked.has(id)) return null
  return entry.before
}

/** The same for re-applying rollback entry `id`: the values it would restore, or null if not allowed. */
export function reapplyValues(state: DialingState, id: string): Partial<ControlState> | null {
  const rollback = state.changes.find(c => c.id === id)
  if (!rollback?.before || !rollback.after) return null
  const log = logStatus(state.changes, state.controls)
  if (state.stop || !log.canReapply.has(id) || log.blocked.has(id)) return null
  return rollback.before
}

// ─── The ways the state can change ────────────────────────────────────────────

type LogExtras = Pick<ChangeEntry, 'before' | 'after' | 'isRollback' | 'rollbackOf' | 'reapplyOf'>

/** Adds one entry to the top of the log. */
function logged(state: DialingState, at: number, diff: string, extras: Partial<LogExtras> = {}): DialingState {
  const entry: ChangeEntry = { id: `change_${state.nextId}`, when: new Date(at), diff, author: 'You', isRollback: false, ...extras }
  return { ...state, changes: [entry, ...state.changes], nextId: state.nextId + 1 }
}

export function dialingReducer(state: DialingState, action: DialingAction): DialingState {
  switch (action.type) {
    // A lever was applied: record what it was and what it became.
    // Refused while dialing is stopped, when nothing would change, and when it
    // would leave the warn threshold at or above the pause threshold.
    case 'leversChanged': {
      if (state.stop) return state
      if (leversAre(state.controls, action.patch)) return state
      if (wouldBreakThresholds(state.controls, action.patch)) return state
      const before = valuesOf(state.controls, action.patch)
      const next = { ...state, controls: { ...state.controls, ...action.patch } }
      return logged(next, action.at, action.diff, { before, after: action.patch })
    }

    // Rollback puts back only the levers that entry changed. Refused unless the
    // entry is the one the log currently offers, and the result keeps warn below pause.
    case 'rolledBack': {
      const values = rollbackValues(state, action.id)
      const entry = state.changes.find(c => c.id === action.id)
      if (!values || !entry) return state
      const next = { ...state, controls: { ...state.controls, ...values } }
      return logged(next, action.at, `Rolled back: "${entry.diff}"`, { before: entry.after, after: values, isRollback: true, rollbackOf: entry.id })
    }

    // Re-apply reverses a rollback: the same levers go back to what they were just before it.
    case 'reapplied': {
      const values = reapplyValues(state, action.id)
      const rollback = state.changes.find(c => c.id === action.id)
      if (!values || !rollback) return state
      const original = state.changes.find(c => c.id === rollback.rollbackOf)
      const next = { ...state, controls: { ...state.controls, ...values } }
      return logged(next, action.at, `Re-applied: "${original?.diff ?? rollback.diff}"`, { before: rollback.after, after: values, reapplyOf: rollback.id })
    }

    // Stopping twice, or resuming when not stopped, changes nothing: so a timer
    // and a click landing together are counted once.
    case 'stopped': {
      if (state.stop) return state
      const next = { ...state, stop: { reasonLabel: action.reasonLabel, resumeAt: action.at + action.resumeMinutes * 60 * 1000 } }
      return logged(next, action.at, `Dialing stopped — resume in ${action.resumeMinutes} min · ${action.reasonLabel}`)
    }
    case 'resumed': {
      if (!state.stop) return state
      return logged({ ...state, stop: null }, action.at, action.note)
    }

    // An evaluation window closed: freeze its result with the limits in force, and open the next window.
    case 'evalClosed':
      return { ...state, realized: { floor: action.floor, pauseLimit: state.controls.fcrPauseThreshold }, evalStartedAt: action.at }

    default:
      return state
  }
}
