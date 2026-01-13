# Design for Initial Project Setup

## Architecture Overview

The project will follow a simple client-server architecture.

-   **Backend**: A Node.js server using Express.js. It will have two main responsibilities:
    1.  Serving the static frontend application.
    2.  Providing a RESTful API for the frontend to consume placement data.

-   **Frontend**: A vanilla JavaScript application. It will be responsible for:
    1.  Rendering the r/place canvas.
    2.  Fetching data from the backend.
    3.  Updating the canvas in real-time.

-   **Data Pipeline**: A crucial component on the backend that will handle reading from large data files. It will be designed to be memory-efficient, loading only small chunks of data as needed and ensuring no more than two data files are held in memory at any given time. This will be a set of utility functions used by the service layer.

## Data Flow

1.  The user opens the website.
2.  The browser requests `index.html` and associated assets from the Node.js server.
3.  The frontend JavaScript makes an initial API call to `/api/placements` to get the first batch of data.
4.  The backend's data pipeline reads a chunk from the current data file.
5.  The server responds with the data.
6.  The frontend renders the canvas with the received data.
7.  The frontend continues to poll `/api/placements` for subsequent data chunks, updating the canvas as new data arrives.
8.  When the end of a data file is reached, the data pipeline will seamlessly open the next file. When all files are processed, it will loop back to the first file.
