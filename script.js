const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 2000; // Number of rows and columns
let cellWidth, cellHeight;
let stateSequence = 0; // Store the latest state sequence index
let gridData = null; // Store the fetched canvas state

// Resize the canvas and recalculate the size of each grid cell
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cellWidth = canvas.width / gridSize;
  cellHeight = canvas.height / gridSize;
}

// Paint a specific subdivision (cell) on the grid
function paintSubdivision(row, col, color) {
  ctx.fillStyle = color;
  ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
}

// Fetch and paint the entire canvas (on page load or when the full state is returned)
async function paintFullCanvas() {
  try {
    const response = await fetch('http://localhost:3000/canvas-state');
    const data = await response.json();

    if (!data.canvasState || data.canvasState.length === 0) {
      return;
    }

    gridData = data; // Store the fetched data globally

    // Paint only the visible portion of the canvas once
    const visibleRows = gridSize; // Could restrict to visible part if desired
    const visibleCols = gridSize; // Could restrict to visible part if desired
    for (let row = 0; row < visibleRows; row++) {
      for (let col = 0; col < visibleCols; col++) {
        paintSubdivision(row, col, data.canvasState[row][col]);
      }
    }

    stateSequence = data.stateSequence;
    console.log('Full State Loaded. Current State Sequence:', stateSequence);
  } catch (err) {
    console.error('Error fetching the canvas state:', err);
  }
}

// Fetch and apply all updates since the last known state sequence
async function fetchUpdates() {
  try {
    const response = await fetch(`http://localhost:3000/canvas-update?stateIndex=${stateSequence}`);
    const data = await response.json();

    // // Log the response for debugging
    // console.log('Fetched updates:', data);

    // Ensure that the updates array exists before looping
    if (!data.updates || data.updates.length === 0) {
      // console.log('No updates to process.'); // No updates from server
      return; // No updates available, so we exit the function
    }

    // Apply individual updates (safely handled)
    data.updates.forEach(update => {
      // Log each update to verify the content
      // console.log(`Applying update for row: ${update.row}, col: ${update.col}, color: ${update.color}`);

      // Ensure the update has valid row, col, and color
      if (update.row != null && update.col != null && update.color) {
        // Paint the subdivision on the canvas
        paintSubdivision(update.row, update.col, update.color);

        // Update the gridData to reflect the new state
        if (gridData && gridData.canvasState) {
          gridData.canvasState[update.row][update.col] = update.color;
          // console.log(`Updated state for row ${update.row}, col ${update.col}`);
        }
      } else {
        console.warn(`Invalid update data:`, update); // Warn if the data is invalid
      }
    });

    // Log the previous and new state sequences
    // console.log(`Previous state sequence: ${stateSequence}`);
    stateSequence = data.stateSequence; // Update the sequence number
    // console.log(`Updated state sequence: ${stateSequence}`);
  } catch (err) {
    console.error('Error fetching updates:', err);
  }
}

// Initialize the canvas and paint it on first load
resizeCanvas();
window.addEventListener('load', paintFullCanvas);

// Fetch updates from the server every 5 seconds (or as needed)
setInterval(fetchUpdates, 250);

// Resize the canvas when the window is resized
window.addEventListener('resize', resizeCanvas);
