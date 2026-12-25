# Spec Delta

## MODIFIED Requirements

### Requirement: Navigation lists the available decks as links
The navigation, labelled "Choose a card set", SHALL show one item per available deck, named after the deck. Each item SHALL be a link to the address of that deck, not a button. The navigation SHALL be in the header, or in the mobile menu on screens where the header shows the menu button.

#### Scenario: Decks listed as links
- **WHEN** a signed-in player views any page on a screen wider than 640px and the decks have loaded
- **THEN** the navigation "Choose a card set" in the header contains a link for every available deck, such as "dinos" and "alfabet"
- **AND** the navigation contains no buttons for choosing a deck

#### Scenario: Decks listed in the mobile menu
- **WHEN** a signed-in player opens the menu on a screen up to 640px wide and the decks have loaded
- **THEN** the navigation "Choose a card set" in the menu contains a link for every available deck
- **AND** the navigation contains no buttons for choosing a deck

#### Scenario: Link address
- **WHEN** the player inspects the link "alfabet"
- **THEN** it points to `/game/alfabet`

### Requirement: Logout stays a button
The "Bye!" control in the header or the mobile menu SHALL remain a button, because it signs the player out rather than leading to a page.

#### Scenario: Logout control
- **WHEN** a signed-in player views the header on a screen wider than 640px, or the open menu on a smaller screen
- **THEN** "Bye!" is a button and choosing it signs the player out
