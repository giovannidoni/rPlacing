## MODIFIED Requirements

### Requirement: Render Canvas Grid
The frontend MUST render the grid as received, without applying additional coordinate rotation transforms.

#### Scenario: `initial-load`
- **Given** the `index.html` page is loaded
- **When** the page finishes loading
- **Then** the grid should be rendered directly from the API data, which is already rotated.
