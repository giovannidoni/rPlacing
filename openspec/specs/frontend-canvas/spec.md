# frontend-canvas Specification

## Purpose
TBD - created by archiving change setup-initial-project. Update Purpose after archive.
## Requirements
### Requirement: Render Canvas Grid
The frontend MUST render the grid as received, without applying additional coordinate rotation transforms.

#### Scenario: `initial-load`
- **Given** the `index.html` page is loaded
- **When** the page finishes loading
- **Then** the grid should be rendered directly from the API data, which is already rotated.

### Requirement: Display Placements
The frontend MUST fetch data from the backend and display the placements on the canvas.

#### Scenario: `fetch-and-render`
- **Given** an empty canvas grid
- **When** the frontend receives placement data from the `/api/placements` endpoint
- **Then** the corresponding pixels on the grid should be colored according to the data.

### Requirement: Update Canvas
The frontend MUST periodically poll for new data and update the canvas.

#### Scenario: `polling-for-updates`
- **Given** an initialized canvas with some placements
- **When** a subsequent request to `/api/placements` returns new data
- **Then** the new placements should be rendered on the canvas, overwriting any previous pixels at the same coordinates.

### Requirement: Zoom Navigation
The frontend MUST provide a zoom navigation interface to allow users to inspect the canvas in detail.

#### Scenario: `zoom-controls`
- **Given** the canvas is displayed
- **When** the user clicks the zoom in button
- **Then** the canvas scale should increase.
- **When** the user clicks the zoom out button
- **Then** the canvas scale should decrease.
- **And** the aspect ratio of the pixels (perfect squares) MUST be preserved.

