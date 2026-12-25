# Proposal

## Why

On phones the header needs two rows to fit the decks, the profile button and "Bye!". That takes height from the board, which makes the cards smaller, and every new deck adds to the problem. A menu keeps the header at one row however many decks there are.

## What Changes

- At 640px wide and below, the header shows only the logo and a menu button. The second header row with the decks disappears.
- The menu button opens a full-screen menu with, in this order: the decks as large links, "Your profile" and "Bye!".
- The current deck is highlighted in the menu. The phone header does not name it.
- The menu closes with a close button, the `Esc` key, or by choosing any item. Closing it without choosing leaves the game as it was.
- The timer keeps running while the menu is open.
- When the screen becomes wider than 640px, the menu closes and the full header returns.
- Above 640px nothing changes.

Out of scope: pausing the game, changing the header on wider screens, a new shared button component (#122), and what choosing a deck, the profile or "Bye!" does.

## Capabilities

### New Capabilities

- `mobile-menu`: the menu button and full-screen menu that replace the header controls on phones: when they appear, what they contain, how the menu closes, and how it affects a running game.

### Modified Capabilities

- `deck-navigation`: on phones the deck links and "Bye!" are in the menu instead of directly in the header.
- `user-session`: on phones a player signs out from the menu.
- `user-profile`: on phones the profile page is reached from the menu.

## Impact

- `src/app/nav/mobile-menu/`: new component with the menu button and the full-screen dialog.
- `src/app/nav/navigation/`: the deck, profile and logout controls, shown in the header or in the menu.
- `src/app/ui/layout/layout.component.css`: the wrapping second header row is removed.
- `src/app/game/scoreboard/top-layer.ts`: moves to a shared folder, because the menu needs the same closing helper.
- `e2e/header.spec.ts`: its phone sizes now go through the menu.
- No new dependencies; `@angular/cdk` is already installed.
