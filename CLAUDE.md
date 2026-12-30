# Project rules: dialing prototype

Global rules in `~/.claude/CLAUDE.md` apply. This file is what is specific to this prototype. The brief is `spec/BRIEF.md`; read it before changing behaviour.

- **Design system:** Tiny Wire, tokens and fonts only, vendored in `src/lib/` and pinned by `src/lib/.tinywire-version`. Never edit those files; run `scripts/sync-tinywire.sh` to update. App tokens go in `src/app-tokens.css`, app styles in `src/App.css`.
- **Colour, spacing, type:** read a Tiny Wire token. No hardcoded values.
- **Where things live:** the Manual Levers page and its field drafts are in `src/App.tsx`; the session's facts and their rules are in `src/dialingState.ts`; numbers, types and pure helpers are in `src/model.ts`. The shell, side rail and phone bottom bar are in `src/components/`. Styles are classes in `src/App.css`; the phone rules are the block under `@media (max-width: 768px), (max-height: 500px)`.
- **State: one source per fact.** These rules exist because the same bug kept returning when each part of the page worked a fact out for itself.
  - *The session's facts* (applied levers, change log, stop, evaluation result) live in `src/dialingState.ts` and change only through its actions (`leversChanged`, `rolledBack`, `reapplied`, `stopped`, `resumed`, `evalClosed`). The rules for what is allowed are enforced there: no lever change while stopped, warn below pause, rollback on the newest change only, resume once. The page asks the model (`rollbackValues`, `reapplyValues`, `logStatus`) and does not restate a rule. The one check that stays with the fields is the range of what is typed (`parseInRange`).
  - *Never store what can be worked out.* Badges and buttons in the log come from `logStatus`; the rate dots from `rateStatus`; the countdown from the stop's resume time; "has the user changed anything" from the log.
  - *Facts read applied values; previews may read what is being typed.* A dot, a status or a logged result reads `controls`. Only the projection previews a draft, and only once the draft could be applied.
  - *Every action carries its time* (`at`). `dialingState.ts` never reads the clock; handlers read it with `timeNow()` and pass it in.
  - *Closing things* goes through `useDismiss` (Escape or a press outside).
  - *Not yet in the model:* tolerance and evaluation window are still page state, and the five number fields are still five copies of the same blur and restore logic. The planned fix is one `NumberField` component; until then, change all five together.
  - Fix a state bug at its source, not at the spot where it was noticed.
- **Number fields:** every one goes through `parseInRange` (plain digits, in range). A rejected value restores the last good one after the pointer is released, so the next click is not lost. Test fields key by key, the way a person types, not by setting the value in one go.
- **All numbers are illustrative estimates** (3.2% now, warn 4%, pause 5%). Keep them; never describe them as real or as abstracted business figures. "Failed connection" means a client was ready to talk and no banker was free.
- **Do not add content, screens or copy** without a yes. The README says only what the prototype does.
- **Check:** `npm run check` (typecheck, lint, Tiny Wire drift check, build). The drift check needs the `tiny-wire` repo beside this one.
- **Deploy:** Netlify site `dialing`. Auto-builds are off, so nothing deploys on push. `/ship` makes a preview; `/launch` from `main` is the only way to production.
- **Phone check:** the browser pane cannot go narrower than the page, so test phone widths in a same-origin iframe at 320, 375 and 430px.
