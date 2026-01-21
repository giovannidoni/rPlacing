## MODIFIED Requirements

### Requirement: Render Canvas Grid
The frontend MUST render a grid that represents the r/place canvas, optimizing for mobile viewing and visual clarity.

#### Scenario: `initial-load`
- **Given** the `index.html` page is loaded
- **When** the page finishes loading
- **Then** a grid of pixels should be visible on the screen.
- **And** the grid MUST be rotated 90 degrees clockwise.
- **And** the grid MUST fill the available screen space.

#### Scenario: `pixel-rendering`
- **Given** a canvas with placement data
- **When** the pixels are rendered
- **Then** each pixel MUST be displayed as a perfect rectangle.
- **And** the internal resolution should match the display resolution to avoid blurring.

## ADDED Requirements

### Requirement: Zoom Navigation
The frontend MUST provide a zoom navigation interface to allow users to inspect the canvas in detail.

#### Scenario: `zoom-controls`
- **Given** the canvas is displayed
- **When** the user clicks the zoom in button
- **Then** the canvas scale should increase.
- **When** the user clicks the zoom out button
- **Then** the canvas scale should decrease.
- **And** the aspect ratio of the pixels (perfect squares) MUST be preserved.
