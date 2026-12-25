# Spec Delta

## Purpose

Defines the menu that replaces the header controls on phones: when it is available, what it contains, how a player opens and closes it, and what happens to a running game meanwhile.

## ADDED Requirements

### Requirement: Phone header shows only the logo and a menu button
On screens up to and including 640px wide, the header of a signed-in player SHALL be a single row with the logo and a button named "Menu", and SHALL NOT show the deck links, the profile link or "Bye!". On wider screens the header SHALL show those controls directly and SHALL NOT show the menu button.

#### Scenario: On a phone
- **WHEN** a signed-in player views any page on a 375px wide screen
- **THEN** the header shows the logo and the "Menu" button on one row
- **AND** no deck link, profile link or "Bye!" button is visible

#### Scenario: Narrowest supported phone
- **WHEN** a signed-in player views the game on a 320x568 screen
- **THEN** the logo, the "Menu" button and the whole board are inside the screen

#### Scenario: At the boundary
- **WHEN** the screen is 640px wide
- **THEN** the "Menu" button is shown
- **AND** at 641px wide the deck links, the profile link and "Bye!" are shown in the header instead

### Requirement: Menu contains every header control
Choosing the "Menu" button SHALL open a menu that covers the whole screen and contains, in this order, a link for every available deck, a link "Your profile" and the button "Bye!".

#### Scenario: Open the menu
- **WHEN** the player chooses "Menu"
- **THEN** a full-screen menu shows the links "frameworks", "dinos" and "alfabet", then "Your profile", then "Bye!"

#### Scenario: More items than fit
- **WHEN** the items are taller than the screen, such as on a phone held sideways
- **THEN** the menu scrolls, so that every item and the close button can be reached

### Requirement: Menu marks the current deck without relying on color
The link of the deck being played SHALL be marked in the menu with an underline in addition to its background color.

#### Scenario: Current deck in the menu
- **WHEN** the player is playing "dinos" and opens the menu
- **THEN** the link "dinos" is underlined and the other deck links are not

### Requirement: Choosing a menu item closes the menu
Choosing any item in the menu SHALL close the menu and do what the same control does in the header on wider screens.

#### Scenario: Choose another deck
- **WHEN** the player is playing "dinos" and chooses "alfabet" in the menu
- **THEN** the menu closes and a new game with the alphabet deck is shown

#### Scenario: Choose the deck being played
- **WHEN** the player has flipped cards in "dinos" and chooses "dinos" in the menu
- **THEN** the menu closes and a new game of "dinos" starts

#### Scenario: Choose the profile
- **WHEN** the player chooses "Your profile" in the menu
- **THEN** the menu closes and the profile page is shown

#### Scenario: Sign out
- **WHEN** the player chooses "Bye!" in the menu
- **THEN** the login page is shown without the menu

### Requirement: Menu can be closed without choosing
The player SHALL be able to close the menu with a visible close button named "Close menu" or with the `Esc` key, and SHALL then be back on the same page.

#### Scenario: Close button
- **WHEN** the menu is open and the player chooses "Close menu"
- **THEN** the menu closes and the page they were on is shown

#### Scenario: Escape key
- **WHEN** the menu is open and the player presses `Esc`
- **THEN** the menu closes and the page they were on is shown

### Requirement: Opening the menu does not affect the game
Opening the menu, or closing it without choosing an item, SHALL NOT restart, pause or otherwise change a running game. The timer SHALL keep running while the menu is open.

#### Scenario: Game kept
- **WHEN** the player has matched a pair, opens the menu and closes it without choosing an item
- **THEN** the pair is still matched and the number of tries is unchanged

#### Scenario: Timer keeps running
- **WHEN** a game is running and the player keeps the menu open for 5 seconds
- **THEN** the timer shows about 5 seconds more than when the menu was opened

### Requirement: Menu closes when the screen becomes wide
When the menu is open and the screen becomes wider than 640px, the menu SHALL close and the full header SHALL be shown.

#### Scenario: Phone turned sideways
- **WHEN** the menu is open on a 375x700 screen and the screen becomes 700x375
- **THEN** the menu is closed and the header shows the deck links, the profile link and "Bye!"

#### Scenario: Turned back
- **WHEN** the screen then becomes 375x700 again
- **THEN** the "Menu" button is shown and the menu stays closed

### Requirement: Menu works with a keyboard and assistive technology
The open menu SHALL be announced as a dialog named "Menu", and the page behind it SHALL NOT be reachable. When the player closes it without choosing an item, focus SHALL return to the "Menu" button.

#### Scenario: Focus stays in the menu
- **WHEN** the menu is open and the player moves through it with the Tab key
- **THEN** no control on the page behind the menu receives focus

#### Scenario: Focus after closing
- **WHEN** the player closes the menu with `Esc`
- **THEN** the "Menu" button has focus

### Requirement: Menu motion respects user preference
The menu SHALL fade in and out briefly. For players who prefer reduced motion, it SHALL open and close without animation.

#### Scenario: Default motion
- **WHEN** the menu opens or closes and the player has no reduced-motion preference
- **THEN** it fades instead of appearing or disappearing at once

#### Scenario: Reduced motion
- **WHEN** the menu opens or closes and the player prefers reduced motion
- **THEN** it appears or disappears at once
