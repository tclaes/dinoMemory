# Spec Delta

## MODIFIED Requirements

### Requirement: Signing out shows the login page
The system SHALL end the player's session when they select the "Bye!" button in the header, or in the mobile menu on phones, and SHALL then show the login page, regardless of which page the player was on.

#### Scenario: Sign out from the game
- **WHEN** a signed-in player on the game page selects "Bye!"
- **THEN** the login page is shown
- **AND** the "Bye!" button is no longer visible

#### Scenario: Sign out from the profile page
- **WHEN** a signed-in player on the profile page selects "Bye!"
- **THEN** the login page is shown

#### Scenario: Sign out on a phone
- **WHEN** a signed-in player on a 375px wide screen opens the menu and selects "Bye!"
- **THEN** the login page is shown
