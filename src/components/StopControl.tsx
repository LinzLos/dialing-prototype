// The "Stop all dialing" button and its form.
// StopControl owns whether the form is open. The page gives it a new key on
// every navigation, which rebuilds it closed, so the form can never be found
// open on return, including after the browser's Back button.
// StopPopover exists only while open, so its two choices start from the
// defaults every time and a cancelled choice is forgotten.
import { useCallback, useEffect, useRef, useState } from 'react'

const STOP_REASONS: Record<string, string> = {
  technical:  'Technical issue',
  compliance: 'Compliance hold',
  capacity:   'Capacity constraint',
  planned:    'Planned pause',
  other:      'Other',
}

type Props = {
  /** Called with the minutes until resume and the reason's label. */
  onApply: (resumeMinutes: number, reasonLabel: string) => void
  onClose: () => void
  /** The element holding the trigger and this form; a press outside it closes the form. */
  boundary: React.RefObject<HTMLElement | null>
}

function StopPopover({ onApply, onClose, boundary }: Props) {
  const [resume, setResume] = useState('30')
  const [reason, setReason] = useState('technical')
  const firstField = useRef<HTMLSelectElement>(null)

  // Focus lands in the form when it opens. Escape, or a press outside, closes it.
  useEffect(() => {
    firstField.current?.focus({ preventScroll: true })
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    function onPointer(e: PointerEvent) {
      if (!boundary.current?.contains(e.target as Node)) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [onClose, boundary])

  return (
    <div className="stop-popover" role="dialog" aria-label="Stop all dialing">
      <div className="stop-intent-row">
        <span className="stop-intent-label">Stop all dialing</span>
        <span className="tag tag-danger">Hard stop</span>
      </div>
      <div className="stop-expand">
        <div className="field-group" style={{ marginBottom: 0 }}>
          <label className="field-label" htmlFor="stop-resume-hdr">Resume after</label>
          <select ref={firstField} id="stop-resume-hdr" className="select" value={resume} onChange={e => setResume(e.target.value)}>
            <option value="15">15 min</option>
            <option value="30">30 min</option>
            <option value="60">60 min</option>
            <option value="120">2 hours</option>
            <option value="240">4 hours</option>
          </select>
        </div>
        <div className="field-group" style={{ marginBottom: 0 }}>
          <label className="field-label" htmlFor="stop-reason-hdr">Reason</label>
          <select id="stop-reason-hdr" className="select" value={reason} onChange={e => setReason(e.target.value)}>
            {Object.entries(STOP_REASONS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-8)', alignItems: 'center' }}>
          <button className="btn-danger" onClick={() => onApply(parseInt(resume), STOP_REASONS[reason])}>Apply</button>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default function StopControl({ onApply }: { onApply: (resumeMinutes: number, reasonLabel: string) => void }) {
  const [open, setOpen] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  // Closing hands focus back to the button that opened the form.
  const close = useCallback(() => {
    setOpen(false)
    triggerRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <div className="stop-header-control" ref={boxRef}>
      <button
        ref={triggerRef}
        className={`btn-stop${open ? ' btn-stop--open' : ''}`}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen(v => !v)}
      >
        Stop all dialing
        <span className="tag tag-danger">Hard stop</span>
      </button>

      {/* Scrim — mobile only, closes the form on tap */}
      {open && <div className="stop-scrim" onClick={close} />}

      {/* The form floats below the trigger, with no layout shift */}
      {open && <StopPopover onApply={onApply} onClose={close} boundary={boxRef} />}
    </div>
  )
}
