# Project rules: dialing prototype

Global rules in `~/.claude/CLAUDE.md` apply. This file is what is specific to this prototype. The brief is `spec/BRIEF.md`; read it before changing behaviour.

- **Design system:** Tiny Wire, tokens and fonts only, vendored in `src/lib/` and pinned by `src/lib/.tinywire-version`. Never edit those files; run `scripts/sync-tinywire.sh` to update. App tokens go in `src/app-tokens.css`, app styles in `src/App.css`.
- **Colour, spacing, type:** read a Tiny Wire token. No hardcoded values.
- **Where things live:** the whole Manual Levers page, its state and its model are in `src/App.tsx`. The shell, side rail and phone bottom bar are in `src/components/`. Styles are classes in `src/App.css`; the phone rules are the block under `@media (max-width: 768px), (max-height: 500px)`.
- **Number fields:** every one goes through `parseInRange` (plain digits, in range). A rejected value restores the last good one after the pointer is released, so the next click is not lost. Test fields key by key, the way a person types, not by setting the value in one go.
- **All numbers are illustrative estimates** (3.2% now, warn 4%, pause 5%). Keep them; never describe them as real or as abstracted business figures. "Failed connection" means a client was ready to talk and no banker was free.
- **Do not add content, screens or copy** without a yes. The README says only what the prototype does.
- **Check:** `npm run check` (typecheck, lint, Tiny Wire drift check, build). The drift check needs the `tiny-wire` repo beside this one.
- **Deploy:** Netlify site `dialing`. Auto-builds are off, so nothing deploys on push. `/ship` makes a preview; `/launch` from `main` is the only way to production.
- **Phone check:** the browser pane cannot go narrower than the page, so test phone widths in a same-origin iframe at 320, 375 and 430px.
