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

