<!-- BRIEF.md: what the dialing prototype is, who it is for, and what done means. DRAFT written 2026-12-29 from the build itself; lines marked (check) are for Lindsay to confirm or change. -->

# Predictive Dialing: Manual Levers

## 1. Intent and users

A rebuild, for the portfolio, of the Manual Levers screen Lindsay designed as part of The Key (the Tuning the Key case study). It shows how an operations lead pushes call volume up or down in real time without overdialing: move a lever, see what it will do before and after, and take it back if it was wrong.

The number to watch is failed connections: a client was live and ready to talk, a transfer was tried, and no banker was free.

In the story, the user is a contact-centre operations lead. In practice, the reader is a hiring manager or reviewer clicking through from zunigo.net.

Internal system names have been changed, and all numbers are illustrative estimates, not real data.

## 2. Design system

Tiny Wire, vendored at v1.7 (`src/lib/tokens.css`, `src/lib/fonts.css`, pin in `src/lib/.tinywire-version`), synced with `scripts/sync-tinywire.sh`. Tokens and fonts only; the components are the prototype's own, written against those tokens.

## 3. Timebox

- **Decider:** me.
- **Cadence or deadline:** no fixed release. Changes go out when an interview or a reviewer's note calls for one. (check)

## 4. Acceptance criteria

1. Every number field takes plain digits in its range and refuses anything else (negatives, text, decimals where they make no sense), says why, and restores the last good value.
2. Every applied change lands in the change log with who, when and what, and can be rolled back and re-applied.
3. While dialing is stopped, every lever is locked and the banner counts down to resume.
4. The page fits a phone from 320px wide, upright and sideways, with the bottom bar and theme switch reachable.
5. `npm run check` passes: typecheck, lint, Tiny Wire drift check, build.

**Evidence each change arrives with:** a Netlify preview URL and a screenshot of the changed part.

## 5. Guardrails and out of scope

- **Guardrails:**
  - No real data, client names or internal system names.
  - The numbers stay: 3.2% now, warn at 4%, pause at 5%. They are estimates and are called that.
  - The README says only what the prototype does.
  - No content, screens or copy added without Lindsay's yes.
  - Vendored Tiny Wire files are never hand-edited.
- **Out of scope:**
  - A back end or saved data. Everything is simulated in the browser and resets on reload.
  - The other four nav items (Routing, Channels, Team, History). They are preview-only pages.
  - The evaluation projections as a shipped feature. They are shown here but did not ship.

## 6. Success signal

- **Product:** a reviewer can try every lever and field without finding a value the screen should have refused. (Proxy: reviewer notes received after a walkthrough.)
- **AI-assisted process:** a fix lands right the first time, tested key by key the way a person types, with no line added to `~/Dev/active/ide-setup/misses.md`.

## 7. Ledger

| Idea | First preview | Launched | Outcome |
| --- | --- | --- | --- |
| Reviewer's fix: -5 spare bankers accepted; all five number fields validated | 2026-12-28 | 2026-12-29 | Fixed and confirmed on the live site; reply sent to the reviewer |
| Failed-connection wording | 2026-12-29 | 2026-12-29 | Live |
| Works on a phone: short nav labels, contained table, sideways bar, theme switch | 2026-12-29 | 2026-12-29 | Live |

## Decided / Open questions

**Decided**
- 2026-12-28: The footer and README say names are changed and numbers are illustrative estimates.
- 2026-12-29: What shipped. Everything shown shipped except the evaluation projections.
- 2026-12-29: Rollback is oversight: a setting is put back to an earlier value. It does not undo what already happened on the line.
- 2026-12-29: Netlify auto-builds are off. Production goes out only by `/launch`.
- 2026-12-29: The README was changed to match the prototype on segments, thresholds and Tiny Wire.

**Open**
- The pause threshold never pauses dialing. The status changes colour and the field warns, but nothing stops.
- The segment focus records its minutes but does not count them down.
- The browser tab says "Lead Allocation"; the header and README say "Predictive Dialing · Manual Levers".
