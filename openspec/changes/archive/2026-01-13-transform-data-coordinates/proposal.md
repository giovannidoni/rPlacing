# Proposal: Transform Data Coordinates
## Why
The user identified that handling rotation solely on the frontend is error-prone and prefers the data pipeline to maintain a rotated state. This simplifies the frontend rendering logic (no complex canvas transforms needed for coordinate mapping) and ensures consistency across different clients.

## What Changes
-   **Backend**: 
    -   Update `DataPipeline` or `server.js` to transform coordinates (x, y) -> (y, 1000-x) (for 90 deg rotation) before storing them in memory or serving them.
    -   Alternatively, just swap X/Y in the loop if that's sufficient for the desired rotation.
    -   Ensure `globalGrid` and `recentUpdates` reflected the transformed state.
-   **Frontend**:
    -   Remove rotation logic from `script.js`.
    -   Render pixels directly as received.

## Impact
-   **Affected Specs**: `backend-server`, `frontend-canvas`.
-   **Affected Code**: `server.js` (or `dataPipeline.js`), `script.js`.
