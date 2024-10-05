const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors()); // Enable CORS

// Create a 500x500 grid filled with initial colors (white)
const gridSize = 500;
let canvasState = Array(gridSize).fill().map(() => Array(gridSize).fill('#FFFFFF'));

// Initialize the state sequence (starts at 0)
let stateSequence = 0;

// Maximum number of updates to store
const MAX_UPDATES = 100; // Maximum number of updates to keep track of

// Array to keep track of the last `N` updates
let updates = [];

// Function to generate a random color in hex format
function generateRandomColor() {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
}

// Function to update one random subdivision in the canvas state
function updateSubdivision() {
  const randomRow = Math.floor(Math.random() * gridSize);
  const randomCol = Math.floor(Math.random() * gridSize);
  const newColor = generateRandomColor();

  // Update the color of the random subdivision
  canvasState[randomRow][randomCol] = newColor;

  // Increment the state sequence
  stateSequence++;

  // Store the update in the updates array
  const update = {
    row: randomRow,
    col: randomCol,
    color: newColor,
    stateSequence, // Include the updated state sequence
    formattedTime: new Date().toLocaleTimeString(),
    formattedDate: new Date().toLocaleDateString(),
  };

  // Add the update to the updates array and maintain only the last N updates
  updates.push(update);
  if (updates.length > MAX_UPDATES) {
    updates.shift(); // Remove the oldest update if we exceed the limit
  }

  console.log(`Updated subdivision: Row ${randomRow}, Col ${randomCol}, Color ${newColor}, Sequence: ${stateSequence}`);
}

// Function to return the entire canvas state (on initial load or when the client's state is outdated)
function getFullState() {
  return {
    canvasState, // The full canvas state (2D array of colors)
    stateSequence, // Include the current state sequence
    formattedTime: new Date().toLocaleTimeString(),
    formattedDate: new Date().toLocaleDateString(),
    fullStateReturned: true, // Indicate that the full state was returned
  };
}

// Function to return all updates since a given state index
function getUpdatesSince(stateIndex) {
  return {
    updates: updates.filter(update => update.stateSequence > stateIndex),
    stateSequence, // Always include the current stateSequence in updates
    fullStateReturned: false, // Indicate that this is not the full state
  };
}

// Start the periodic updates (frequency in milliseconds)
const updateFrequency = 5000; // Update every 5 seconds
setInterval(updateSubdivision, updateFrequency);

// Endpoint to get the full canvas state (used on the first load or if client's state is outdated)
app.get('/canvas-state', (req, res) => {
  res.json(getFullState());
});

// Endpoint to get all updates since the provided state index
app.get('/canvas-update', (req, res) => {
  const stateIndex = parseInt(req.query.stateIndex, 10); // Get stateIndex from query params
  if (isNaN(stateIndex)) {
    return res.status(400).json({ error: 'Invalid or missing stateIndex' });
  }

  // If the client's stateSequence matches the server's current stateSequence, return a null update
  if (stateIndex === stateSequence) {
    console.log(`Client's stateSequence (${stateIndex}) matches the server. No updates to send.`);
    return res.json({ updates: null });
  }

  // If the difference between the server's stateSequence and the client's stateIndex is greater than MAX_UPDATES, return the full state
  if (stateSequence - stateIndex > MAX_UPDATES) {
    console.log(`Client requested stateIndex ${stateIndex}, which is too old. Returning full state.`);
    return res.json(getFullState()); // Full canvas state returned if the client's state is outdated
  }

  // Otherwise, return updates since the provided state index
  const updatesSince = getUpdatesSince(stateIndex);
  res.json(updatesSince);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
