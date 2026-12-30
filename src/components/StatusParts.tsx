// Small display parts of the dialing page: the status bar, status rows and the card wrapper that locks while stopped.
import { LOCKED_NOTE, RATE_DOT, rateStatus, type ControlState } from '../model'


export function LockableCard({ disabled, children }: { disabled: boolean; children: React.ReactNode }) {
  return (
    <div title={disabled ? LOCKED_NOTE : undefined}>
      <div className={`card${disabled ? ' card-disabled' : ''}`}>
        {children}
      </div>
    </div>
  )
}

export function StatusBar({ stopActive, controls, liveFcr }: { stopActive: boolean; controls: ControlState; liveFcr: number }) {
  const fcrStatus = rateStatus(liveFcr, controls.fcrWarnThreshold, controls.fcrPauseThreshold)

  const systemStatus = stopActive ? 'stopped' : fcrStatus === 'critical' ? 'critical' : 'ok'

  return (
    <div className="status-bar">
      {!stopActive && (
        <>
          <span className={`status-chip status-chip--${systemStatus}`}>
            <span className="status-chip-dot" />
            Dialing active
          </span>
          <span className="status-bar-rule" />
        </>
      )}

      <div className="status-stat">
        <span className="status-stat-label">Failed connections</span>
        <span className="status-stat-value">
          {/* No calls are being placed while stopped, so there is no rate to show. */}
          <span className={`dot ${stopActive ? 'dot-muted' : RATE_DOT[fcrStatus]}`} />
          {stopActive ? '—' : `${liveFcr}%`}
        </span>
        <span className="status-stat-context">of transfers · warn {controls.fcrWarnThreshold}% · pause {controls.fcrPauseThreshold}%</span>
      </div>

      {!stopActive && (
        <>
          <span className="status-bar-rule" />
          <div className="status-stat">
            <span className="monitoring-dot" />
            <span className="status-stat-label">Monitoring</span>
          </div>
        </>
      )}
    </div>
  )
}

export function StatusVal({ value }: { value: boolean | null }) {
  if (value === null) return <span className="status-val status-val-dash">—</span>
  return value
    ? <span key="ok"   className="status-val status-val-ok">OK</span>
    : <span key="fail" className="status-val status-val-fail">Fail</span>
}

export function StatusRow({ label, value, detail, overall = false }: { label: string; value: boolean | null; detail?: string; overall?: boolean }) {
  return (
    <div className={`status-row${overall ? ' status-row-overall' : ''}${detail ? ' status-row-has-detail' : ''}`}>
      <span className="status-row-label">
        {label}
        {detail && <span className="status-row-detail">{detail}</span>}
      </span>
      <StatusVal value={value} />
    </div>
  )
}
