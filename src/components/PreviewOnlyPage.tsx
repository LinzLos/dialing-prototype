// The placeholder page shown for the nav items that are preview only.
import { Link } from 'react-router-dom'

export default function PreviewOnlyPage({ label }: { label: string }) {
  return (
    <div style={{
      minHeight: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '48px 24px',
    }}>
      <div style={{
        maxWidth: 440,
        textAlign: 'center',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '32px 28px',
        boxShadow: 'var(--shadow-sm, none)',
      }}>
        <div style={{
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--weight-semibold)',
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--text-tertiary)',
          marginBottom: 8,
        }}>
          Preview only
        </div>
        <h1 style={{
          fontSize: 'var(--text-xl, 22px)',
          fontWeight: 'var(--weight-semibold)',
          color: 'var(--text-primary)',
          margin: '0 0 12px',
        }}>
          {label}
        </h1>
        <p style={{
          fontSize: 'var(--text-md, 15px)',
          color: 'var(--text-secondary)',
          lineHeight: 1.5,
          margin: '0 0 20px',
        }}>
          This section isn't wired up in the preview yet. It appears in the nav so the full product surface is visible during the walkthrough.
        </p>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            fontSize: 'var(--text-sm, 14px)',
            fontWeight: 'var(--weight-semibold)',
            color: 'var(--brand)',
            textDecoration: 'none',
          }}
        >
          ← Back to Predictive dialing
        </Link>
      </div>
    </div>
  )
}
