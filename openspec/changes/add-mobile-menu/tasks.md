# Tasks

## 1. Shared closing helper

- [x] 1.1 Move `top-layer.ts` and `top-layer.spec.ts` from `src/app/game/scoreboard/` to `src/app/ui/top-layer/` and update the scoreboard imports; verify the scoreboard and top-layer unit tests pass unchanged

## 2. Menu in the navigation

- [x] 2.1 Move the deck links, profile link and "Bye!" into one `<ng-template>` in `NavigationComponent`, rendered in the header above 640px and in the menu at 640px and below; verify in `navigation.component.spec.ts` with a fake `BreakpointObserver` that each width has exactly one "Choose a card set" navigation, or none while the menu is closed
- [x] 2.2 Add `MobileMenuComponent` with the "Menu" button and the modal `<dialog>` with a "Close menu" button; verify with unit tests for open, close by button, close by `Esc`, and removal when the screen becomes wide
- [x] 2.3 Close the menu when any item is chosen; verify with unit tests that choosing the current deck still restarts the game, "Bye!" still signs out, and closing without choosing does not call `stopGame()`

## 3. Styles

- [x] 3.1 Style the full-screen menu with the existing spacing and font tokens: large pills, highlighted current deck, scrolling when it does not fit; verify with `npm run lint:styles` and screenshots at 320x568, 375x700 and 568x320
- [x] 3.2 Remove the second-row rules for 640px and below from `navigation.component.scss` and `layout.component.css`; verify the header is one row at 320px and unchanged at 641px and 1280px
- [x] 3.3 Add the fade with `@starting-style`, `allow-discrete` and the `data-closing` fallback, and no animation under `prefers-reduced-motion: reduce`; verify in Chromium, also with native exit animation support switched off
- [ ] 3.4 Check the fade in a real Firefox

## 4. Browser tests

- [x] 4.1 Update `e2e/header.spec.ts`: at 320x568 and 375x700 the logo, the "Menu" button and the whole board are in the viewport and every item is reachable in the menu; 667x375 keeps the full header; verify with `npm run e2e`
- [x] 4.2 Add e2e cases at 375x700 for choosing a deck, opening the profile, signing out, closing with `Esc` with focus back on "Menu", a kept game with a running timer, and rotating to 700x375 and back; verify with `npm run e2e`
- [x] 4.3 Update `e2e/profile.spec.ts` so the narrow-screen test opens the profile through the menu, and remove its outdated comment about the wide header; verify with `npm run e2e`

## 5. Final check

- [x] 5.1 Run `npm run lint`, `npm run lint:styles`, `npm run test:ci`, `npm run build` and `openspec validate add-mobile-menu --strict`; verify all pass

## Workflow follow-up

- Archive the change once implemented and reviewed.
