# Implementation Notes - Rotate Render Display

## Files Changed
-   `script.js`:
    -   Implemented rotation logic (-90 degrees).
    -   Reset transform on every draw to prevent overlapping display bugs.
    -   Added zoom/pan logic (partial).
    -   Fetch initial state and poll for updates.
-   `style.css`:
    -   Full screen layout.
    -   Zoom controls styling.
-   `index.html`:
    -   Added zoom buttons.
-   `server.js`:
    -   Implemented server-side caching (`globalGrid`).
    -   Implemented time warping (`VirtualClock`).
    -   Added `/api/initial-state` and `/api/config` endpoints.
-   `dataPipeline.js`:
    -   Added `initialize()` and timestamp support.

## Behavior Changes
-   **Display**: Canvas now rotated -90 degrees to fit mobile portrait screens better.
-   **Rendering**: Pixels are perfect squares.
-   **Startup**: Canvas loads immediately with server state.
-   **Time**: Simulation runs at 60x speed by default (configurable).

## Tests Added/Updated
-   Verified linting passes.
-   Manual verification of rotation and zoom.

## Follow-ups / Debt
-   Zoom UI is basic (+/- buttons).
-   Polling interval is hardcoded in frontend (200ms).
