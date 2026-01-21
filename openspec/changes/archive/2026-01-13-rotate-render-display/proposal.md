# Proposal: Rotate and Enhance Display

## Why
The user has requested better support and visualization across all devices: the rendering should be improved to show the canvas full screen with pixels rendered as perfect squares, the canvas needs to be rotated 90 degrees clockwise and the width and height should adjust to the screens size but without modifying the squared aspect ratio. Allow zoom in a navigation bar to allow users to zoom in and out of the canvas.

## What Changes
-   **Frontend**: 
    -   Update `script.js` to handle canvas rotation.
    -   Improve pixel rendering logic to ensure crisp rectangles.
    -   Ensure full-screen display is robust on mobile and desktop.
    -   Add a navigation bar with zoom in/out controls.
    -   A timer should always run, fetching the latest placements from the server every occurred in a given time laps define and config paremters 
    -   We want to be able to control the time warping factor, to control whether the time runs faster or slower than the real time.
    -   When and user visualise the page running on the page, it should always visualise the last available status, which is a common cache across all users
-   **Specs**:
    -   Update `frontend-canvas` to include rotation and rendering requirements.

## Impact
-   **Affected Specs**: `frontend-canvas`.
-   **Affected Code**: `script.js`, `style.css`.
