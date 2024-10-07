const express = require('express');
const cors = require('cors');
const fs = require('fs'); // Import the file system module
const path = require('path'); // Import path module for working with file paths

const app = express();
const PORT = 3000;
let EPOCH = 0;


app.use(cors()); // Enable CORS

const dataPath = path.join(__dirname, 'data/rplace_2022_0.json'); // This constructs the path to initialState.json in the repo

// Create a 2000x2000 grid filled with initial colors (white)
const gridSize = 1000;
let canvasState = Array(gridSize).fill().map(() => Array(gridSize).fill('#FFFFFF'));

// Initialize the state sequence (starts at 0)
let stateSequence = 0; // This is a global variable

// Maximum number of updates to store
const MAX_UPDATES = 100; // Maximum number of updates to keep track of

// Array to keep track of the last `N` updates
let updates = [];

let timestamp = 1648818235;

try {
  const pixelFile = fs.readFileSync(dataPath, 'utf8'); // Synchronously read the JSON file
  pixelData = JSON.parse(pixelFile); // Parse the JSON file to a JavaScript object
  EPOCH = pixelData.length;
  console.log('Initial state loaded from JSON file.');
} catch (err) {
  console.error('Error reading initialState.json:', err);
  process.exit(1); // Exit the process if there's an error loading the file
}

// Function to generate a random color and return it along with a random subdivision's position
function generateRandomColor() {
  const randomRow = Math.floor(Math.random() * gridSize);
  const randomCol = Math.floor(Math.random() * gridSize);
  const newColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

  return {
    color: newColor,          // The generated random color
    position: { row: randomRow, col: randomCol } // The random subdivision's position
  };
}

// Function to generate a random color in hex format
function generateRplaceColor() {
  const { pixel_color: color, x, y, timestamp } = pixelData[stateSequence];
  return {
    color: color,          // The generated random color
    timestamp: timestamp, // The timestamp
    position: { row: x, col: y } // The random subdivision's position
  };
}

// Function to update one random subdivision in the canvas state
function updateSubdivision() {
  if (stateSequence == EPOCH) {
    stateSequence = 0;
  }
  const result = generateRplaceColor(); // Call the updated generateRandomColor function
  const { color, position, timestamp } = result;

  // Update the color of the random subdivision
  canvasState[position.row][position.col] = color;

  // Directly increment the global `stateSequence`
  stateSequence++;  // Global update, no local destructuring

  // Store the update in the updates array
  const update = {
    row: position.row,
    col: position.col,
    color: color,
    stateSequence, // Include the updated state sequence (global)
    timestamp: timestamp,
    formattedTime: new Date().toLocaleTimeString(),
    formattedDate: new Date().toLocaleDateString(),
  };

  // Add the update to the updates array and maintain only the last N updates
  updates.push(update);
  if (updates.length > MAX_UPDATES) {
    updates.shift(); // Remove the oldest update if we exceed the limit
  }

  // console.log(`Updated subdivision: Row ${position.row}, Col ${position.col}, Color ${color}, Sequence: ${stateSequence}`);
}

// Function to return the entire canvas state (on initial load or when the client's state is outdated)
function getFullState() {
  return {
    canvasState, // The full canvas state (2D array of colors)
    stateSequence, // Include the current global state sequence
    timestamp,
    formattedTime: new Date().toLocaleTimeString(),
    formattedDate: new Date().toLocaleDateString(),
    fullStateReturned: true, // Indicate that the full state was returned
  };
}

// Function to return all updates since a given state index
function getUpdatesSince(stateIndex) {
  return {
    updates: updates.filter(update => update.stateSequence > stateIndex),
    timestamp: updates[updates.length - 1].timestamp,
    stateSequence, // Always include the current global stateSequence in updates
    fullStateReturned: false, // Indicate that this is not the full state
  };
}

// Start the periodic updates (frequency in milliseconds)
const updateFrequency = 100; // Update every 5 seconds
setInterval(() => {
  // Call the update function that modifies the global stateSequence
  updateSubdivision();
}, updateFrequency);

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
    // console.log(`Client's stateSequence (${stateIndex}) matches the server. No updates to send.`);
    return res.json({ updates: null });
  }

  // If the difference between the server's stateSequence and the client's stateIndex is greater than MAX_UPDATES, return the full state
  if (stateSequence - stateIndex > MAX_UPDATES) {
    console.log(`Client requested stateIndex ${stateIndex}, which is too old. Returning full state.`);
    return res.json(getFullState()); // Full canvas state returned if the client's state is outdated
  }

  // Otherwise, return updates since the provided state index
  const updatesSince = getUpdatesSince(stateIndex);
  // console.log(`Sent update for state ${stateSequence} from state. ${stateIndex}`);

  res.json(updatesSince);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
