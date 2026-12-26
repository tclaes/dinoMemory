# Dino Memory Game

- create a new branch for new feature, named `<type>/<kebab-name>` with type `feature`, `fix`, `chore` or `ci`
- Branch from `development` and open pull requests against `development`, never `master`.
- To release, open a pull request from `development` to `master` and merge it with a merge commit; a squash or rebase makes the two branches diverge. Merging to `master` deploys to the live site.
- Code style (early returns, KISS, YAGNI, font tokens): see [coding-style.md](docs/coding-style.md) before writing code.
- Styles: always write native CSS in `.css` files. No Sass mixins or other Sass features, and no new `.scss` files; see [coding-style.md](docs/coding-style.md#styling-native-css).

## Where things live (`src/app/`)

- Import alias: `@game/*` → `src/app/game/*` (tsconfig `paths`); use it instead of `../../..` chains.
- Decks: `nav/navigation` (picker) → `game/playfield/services/game.service.ts` → `deck.service.ts`; models in `game/playfield/model/`.
- Auth: `core/auth/auth-ops.ts` → `services/auth.service.ts` → `guards/auth.guard.ts` → `app.routes.ts`; login UI in `user/components/`, shell in `ui/layout`.
- Shared UI: `ui/`. Every new button is a `<button appButton>` (`ui/button`) with a `variant`: `primary`, `secondary`, `ghost` or `icon`; a link that looks like a button is an `<a appButton>`. Do not style buttons per feature.
- Scores: `game/scoreboard/` (`firestore-ops.ts` wraps Firestore).
- Game state: `game/global`, `game/game-status-bar` (timer, clicks, restart).
- Specs: `openspec/specs/<capability>/spec.md`; open changes in `openspec/changes/`.

## Running things

- Commands: `package.json` scripts. The shell starts in the repo root.
- e2e: `npm run e2e` boots the Auth and Firestore emulators and the dev server itself (needs JDK 21; `firebase-tools` is pinned in `playwright.config.ts`).
- `src/environments/` is gitignored; e2e uses `environment.e2e.ts` via an `angular.json` fileReplacement.
- Firestore rules: `firestore.rules`, also loaded by the emulator. CI does not deploy them; after a release to `master` run `npx firebase-tools deploy --only firestore:rules`.
- CI: `test.yml` (lint, unit, e2e), `deploy.yml` (master → live), `firebase-hosting-pull-request.yml` (PR previews).
