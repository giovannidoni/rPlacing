# backend-server Specification

## Purpose
TBD - created by archiving change setup-initial-project. Update Purpose after archive.
## Requirements
### Requirement: Serve Static Files
The server MUST serve the static files for the frontend application.

#### Scenario: `request-root`
- **Given** a running server
- **When** a GET request is made to `/`
- **Then** the server should respond with `index.html`

#### Scenario: `request-css`
- **Given** a running server
- **When** a GET request is made to `/style.css`
- **Then** the server should respond with `style.css`

#### Scenario: `request-js`
- **Given** a running server
- **When** a GET request ismade to `/script.js`
- **Then** the server should respond with `script.js`

### Requirement: Serve Data Endpoint
The server MUST provide an endpoint to get placement data.

#### Scenario: `request-placements`
- **Given** a running server
- **When** a GET request is made to `/api/placements`
- **Then** the server should respond with a JSON array of placement data.
- **And** the response should have a `Content-Type` header of `application/json`.

### Requirement: Serve Rotated Data
The backend MUST serve placement data with coordinates already transformed to match the target display orientation (90 degrees rotation).

#### Scenario: `data-ingestion`
- **Given** a raw placement with coordinates (x, y)
- **When** the data is processed by the server
- **Then** the coordinates should be transformed to (y, 1000-x) (or equivalent for 90deg) before being stored in the global state or sent to clients.

