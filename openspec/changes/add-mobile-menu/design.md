# Design

## Context

See proposal.md for the motivation. `NavigationComponent` renders the deck links, the profile link and "Bye!", and `LayoutComponent` places it in the header next to the logo. Since #133, at 640px and below the host is `display: contents` and the decks wrap to a second row, using `order`, so the keyboard order differs from the visual order.

The scoreboard already uses a native modal `<dialog>`, with a closing helper in `game/scoreboard/top-layer.ts` for browsers that cannot animate a dialog out.

## Goals / Non-Goals

**Goals:**
- Define each control's behavior once, for both the header and the menu.
- Reuse the dialog approach of the scoreboard.

**Non-Goals:**
- No generic menu or dialog component, and no Angular Material sidenav or menu.
- No changes to `GameService`, `GlobalService` or `TimerService`.
- No shared Button component; that is #122.

## Decisions

### 1. Native `<dialog>` opened with `showModal()`
It provides the top layer, the inert page behind it, `Esc` and focus return. The dialog is labelled by its visible "Menu" heading; the trigger gets `aria-haspopup="dialog"`.
Alternatives: the `popover` attribute (leaves the page behind it reachable by keyboard, wrong for a full-screen menu); `MatSidenav` or `@angular/cdk/dialog` (extra abstraction over a platform feature).

### 2. The full-screen menu is its own component
`MobileMenuComponent` (`nav/mobile-menu/`) owns the trigger, the dialog, opening and closing, and shows whatever is projected into it. `NavigationComponent` keeps the decks, the current deck and `logOut()`, projects its controls into the menu, and calls the menu's `close()` from every item.
Alternative: keep the dialog in `NavigationComponent`. That mixes the dialog's behaviour and styles with the navigation's.

### 3. One template, rendered in one place at a time
The controls go in an `<ng-template>` that is rendered with `NgTemplateOutlet` either directly in the header or inside the dialog. A signal from CDK's `BreakpointObserver.observe('(max-width: 640px)')` picks the place. Only one copy is in the DOM, so there are never two "Choose a card set" navigations.
When the signal turns false, Angular removes the dialog, which also closes it and gives the "closes when wide" behavior.
Alternative: rendering both and hiding one with CSS duplicates the links and landmarks.

### 4. Same 640px breakpoint in CSS and TypeScript
The control styles for inside the menu are scoped to the menu component's element rather than a second media query. The header's wrap rules and the `display: contents`/`order` rules from #133 are removed; the tighter spacing between 640px and 700px stays.

### 5. Share the closing helper
Move `top-layer.ts` and its spec from `game/scoreboard/` to `ui/top-layer/`, because both the scoreboard and the menu use it. The menu uses `closeTopLayer()` for the close button and items, and the same `cancel` handling as the scoreboard for `Esc`. It does not need the light-dismiss helpers: a full-screen menu has no outside.

### 6. Full-screen layout
The dialog overrides the browser's default size limits (`max-width`, `max-height`) and fills `100dvh`, with `overflow-y: auto` and `overscroll-behavior: contain`. The top row mirrors the header, with the close button where the menu button was. The lower header would uncover a decorative circle of the layout that is painted over the timer on narrow phones, so the status bar is layered above the circles, as the deck already is. `display: flex` or `grid` is set only on `[open]`, otherwise the closed dialog would be visible. Items keep the existing pill look, full width, at least 44px high. The profile shows its text next to the icon.

## Risks / Trade-offs

- [Choosing "dinos" by accident restarts the game] → existing behavior of the deck links; the current deck is clearly highlighted.
- [Profile and logout take one extra tap on phones] → accepted, chosen for the simpler header.
- [jsdom may lack `showModal()` and `matchMedia`] → reuse the dialog stub of the scoreboard spec and provide a fake `BreakpointObserver`.
- [Closing before navigating] → `closeMenu()` does not wait for the fade before the link navigates, so the new page appears behind the fading menu.
- [Focus is lost when the dialog is removed on rotation] → acceptable: the menu button is gone as well at that width.
