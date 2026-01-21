# Proposal: Setup Initial Project

## Why
The project currently relies on an ad-hoc implementation that loads the entire dataset into memory. We need to formalize the architecture to support efficient data processing, a structured API, and a separation of concerns between backend and frontend.

## What Changes
-   **Backend**: Refactor `server.js` to serve static files and expose an API endpoint.
-   **Data Pipeline**: Implement `dataPipeline.js` to read data chunks from files sequentially without high memory usage.
-   **Frontend**: Update `script.js` to poll the API and `index.html`/`style.css` for the canvas UI.
-   **Process**: Add linting and formatting configuration.

## Impact
-   **Affected Specs**: `backend-server`, `data-pipeline`, `frontend-canvas`.
-   **Affected Code**: `server.js`, `script.js`, `index.html`, `style.css`.
