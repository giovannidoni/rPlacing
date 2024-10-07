const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 1000; // Number of rows and columns
const initial_canvasState = Array(gridSize).fill().map(() => Array(gridSize).fill('#FFFFFF'));

let cellWidth, cellHeight;
let stateSequence = 0; // Store the latest state sequence index
let timestamp = 1648818235;
let printStateSequence = null; // Store the latest state sequence index
let gridData = {
  canvasState: initial_canvasState,
  stateSequence: 0, // Include the current global state sequence
  timestamp,
  formattedTime: new Date().toLocaleTimeString(),
  formattedDate: new Date().toLocaleDateString(),
  fullStateReturned: null, // Indicate that the full state was returned
};

// Resize the canvas and recalculate the size of each grid cell
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cellWidth = canvas.width / gridSize;
  cellHeight = canvas.height / gridSize;
  reDraw();
}

async function reDraw() {

  // Paint only the visible portion of the canvas once
  const visibleRows = gridSize; // Could restrict to visible part if desired
  const visibleCols = gridSize; // Could restrict to visible part if desired
  for (let row = 0; row < visibleRows; row++) {
    for (let col = 0; col < visibleCols; col++) {
      paintSubdivision(row, col, gridData.canvasState[row][col]);
    }
  }
}

// Paint a specific subdivision (cell) on the grid
function paintSubdivision(row, col, color) {
  ctx.fillStyle = color;
  ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
}

// Function to draw the current local time and date in the bottom-right corner
function drawTimeAndDate(ctx, canvas) {
  const now = new Date(); // Local date and time
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const customDate = `${year}${month}${day}`; // Custom date format: YYYYMMDD
  const timeString = `${hours}${minutes}${seconds}`; // Time in HHMMSS
  const dateTimeString = `${customDate}${timeString}`; // Date and time in one line

  // Set the style for the time and date text
  ctx.font = 'bold 36px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 69, 0, 0.8)'; // Orange text color
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  // Define relative width and height for the area to clear
  const clearWidth = 300;  // 25% of the canvas width
  const clearHeight = 48; // 10% of the canvas height

  // Clear the area where the time and date will be drawn, adjusting to screen size
  ctx.clearRect(canvas.width - clearWidth, canvas.height - clearHeight, clearWidth, clearHeight);

  // Set the position to draw the text in the bottom-right corner with a small margin
  const marginX = 250;  // 2% margin from the right
  const marginY = 48; // 2% margin from the bottom

  // Draw the combined custom date and time in the bottom-right corner
  ctx.fillText(dateTimeString, canvas.width, canvas.height);

  // Set the style for the state sequence (bottom-right corner)
  ctx.font = 'bold 24px "Verdana", Arial, sans-serif';
  ctx.fillStyle = 'rgba(255, 69, 0, 0.8)'; // Orange text color
  ctx.textAlign = 'left'; // Align text to the right
  ctx.textBaseline = 'top'; // Align text to the bottom

  // Clear the area in the top-left corner where the date/time will be drawn (if needed)
  if (stateSequence % 10 == 0) {
    printStateSequence = stateSequence;
    // Draw the combined custom date and time in the bottom-right corner
  }
  if (printStateSequence) {
    ctx.clearRect(0, 0, 500, 48);
    // Draw the date and time in the top-left corner
    // ctx.fillText(`${printStateSequence}`, 10, 10); // Position at (10, 10)
    const date = new Date(timestamp * 1000);

    ctx.fillText(`r/place ${date.toISOString().replace('T', ' ').substring(0, 19)}`, 10, 10); // Position at (10, 10)

  }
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
    timestamp = data.timestamp;
    console.log('e:', data);

    // Paint only the visible portion of the canvas once
    const visibleRows = gridSize; // Could restrict to visible part if desired
    const visibleCols = gridSize; // Could restrict to visible part if desired
    for (let row = 0; row < visibleRows; row++) {
      for (let col = 0; col < visibleCols; col++) {
        paintSubdivision(col, row, data.canvasState[row][col]);
      }
    }

    stateSequence = data.stateSequence;
    printStateSequence = stateSequence;
    console.log('Full State Loaded. Current State Sequence:', stateSequence);
  } catch (err) {
    console.error('Error fetching the canvas state:', err);
  }
  drawTimeAndDate(ctx, canvas);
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
          gridData.canvasState[update.col][update.row] = update.color;
          // console.log(`Updated state for row ${update.row}, col ${update.col}`);
        }
      } else {
        console.warn(`Invalid update data:`, update); // Warn if the data is invalid
      }
    });

    // Log the previous and new state sequences
    // console.log(`Previous state sequence: ${stateSequence}`);
    stateSequence = data.stateSequence; // Update the sequence number
    timestamp = data.timestamp;
    // console.log(`Updated state sequence: ${stateSequence}`);
  } catch (err) {
    console.error('Error fetching updates:', err);
  }
  drawTimeAndDate(ctx, canvas);
}

// Initialize the canvas and paint it on first load
resizeCanvas();
window.addEventListener('load', paintFullCanvas);

// Fetch updates from the server every 5 seconds (or as needed)
setInterval(fetchUpdates, 5000);

// Resize the canvas when the window is resized
window.addEventListener('resize', resizeCanvas);
