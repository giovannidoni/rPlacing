const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 2000;
let cellWidth, cellHeight;

// Store the latest state sequence index (starts at 0)
let stateSequence = 0;

// Resize the canvas and recalculate the size of each grid cell
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cellWidth = canvas.width / gridSize;
  cellHeight = canvas.height / gridSize;
}

// Fetch and paint the entire canvas (on page load or when the full state is returned)
async function paintFullCanvas() {
  const response = await fetch('http://localhost:3000/canvas-state');
  const data = await response.json();

  // Paint the entire canvas with the fetched state
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const color = data.canvasState[row][col];
      paintSubdivision(row, col, color);
    }
  }

  // Draw the time and date
  // drawTimeAndDate(ctx, canvas, data.formattedTime, data.formattedDate);

  // Update the stateSequence with the current one from the server
  stateSequence = data.stateSequence;
  console.log('Full State Loaded. Current State Sequence:', stateSequence);
}

// Paint a specific subdivision
function paintSubdivision(row, col, color) {
  ctx.fillStyle = color;
  ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
}

// Fetch and apply all updates since the last known state sequence
async function fetchUpdates() {
  const response = await fetch(`http://localhost:3000/canvas-update?stateIndex=${stateSequence}`);
  const data = await response.json();

  // If we receive a null update, do nothing
  if (data.updates === null) {
    // console.log('No updates needed, client is up-to-date.');
    return;
  }

  // If we receive a full state, repaint the entire canvas
  if (data.fullStateReturned) {
    // console.log('Received full state, repainting canvas.');
    return paintFullCanvas(); // Call function to repaint the entire canvas
  }

  // Apply updates if we received them
  data.updates.forEach(update => {
    // Update the specific subdivision
    paintSubdivision(update.row, update.col, update.color);

    // Draw the updated time and date
    // drawTimeAndDate(ctx, canvas, update.formattedTime, update.formattedDate);
  });

  // Update the stateSequence to the latest one from the server
  stateSequence = data.stateSequence;

  // Log the updated state sequence
  // console.log('Updated State Sequence:', stateSequence);
}

// Initialize the canvas and paint it on first load
resizeCanvas();
window.addEventListener('load', paintFullCanvas);

// Fetch updates from the server every 5 seconds (or as needed)
setInterval(fetchUpdates, 250);

// Resize the canvas when the window is resized
window.addEventListener('resize', resizeCanvas);
