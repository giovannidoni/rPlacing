## ADDED Requirements

### Requirement: Serve Rotated Data
The backend MUST serve placement data with coordinates already transformed to match the target display orientation (90 degrees rotation).

#### Scenario: `data-ingestion`
- **Given** a raw placement with coordinates (x, y)
- **When** the data is processed by the server
- **Then** the coordinates should be transformed to (y, 1000-x) (or equivalent for 90deg) before being stored in the global state or sent to clients.
