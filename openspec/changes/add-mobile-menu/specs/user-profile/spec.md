# Spec Delta

## MODIFIED Requirements

### Requirement: Profile page is reachable
The system SHALL let a signed-in player open the profile page from the profile button in the header, or from "Your profile" in the mobile menu on phones. A visitor who is not signed in SHALL be sent to the login page instead.

#### Scenario: Open the profile page
- **WHEN** a signed-in player selects the profile button in the header
- **THEN** the profile page is shown

#### Scenario: Open the profile page on a phone
- **WHEN** a signed-in player on a 375px wide screen opens the menu and selects "Your profile"
- **THEN** the profile page is shown

#### Scenario: Not signed in
- **WHEN** a visitor who is not signed in opens the profile page address
- **THEN** the login page is shown
