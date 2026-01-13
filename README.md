# rPlacing

A replica of r/place.

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

## Development

1.  Start the server:
    ```bash
    node server.js
    ```

2.  Open `http://localhost:3000` in your browser.

## Architecture

-   **Backend**: Node.js/Express server (`server.js`) that serves static files and provides a data endpoint (`/api/placements`).
-   **Data Pipeline**: `dataPipeline.js` efficiently reads pixel data from JSON files in the `data/` directory.
-   **Frontend**: Vanilla JS (`script.js`) fetching data and rendering to an HTML5 Canvas (`index.html`).

## Linting

To run the linter:
```bash
npm run lint
```