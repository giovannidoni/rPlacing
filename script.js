const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 500; // Fixed grid size of 500x500 subdivisions
let cellWidth, cellHeight; // Will be dynamically calculated based on screen size

let canvasState = []; // Array to store the current state of the canvas

// Resize the canvas and recalculate cell size
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cellWidth = canvas.width / gridSize;  // Width of each cell based on canvas width
  cellHeight = canvas.height / gridSize; // Height of each cell based on canvas height
  initializeCanvas(); // Repaint canvas with default color
  loadCanvasState(); // Load the saved state after initializing
}

// Function to get a random color from the API
async function getRandomColor() {
  try {
    const response = await fetch('http://localhost:3000/random-color');
    const data = await response.json();
    const color = `#${data.colors[0].hex}`;
    return color;
  } catch (error) {
    console.error('Error fetching color:', error);
    return generateRandomColor();
  }
}

// Function to generate a random color locally
function generateRandomColor() {
  const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  return randomColor;
}

// Function to paint a specific subdivision
function paintSubdivision(row, col, color) {
  ctx.fillStyle = color;
  ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
}

// Function to paint a random subdivision and save its state
async function paintRandomSubdivision() {
  const randomRow = Math.floor(Math.random() * gridSize);
  const randomCol = Math.floor(Math.random() * gridSize);

  // Get a random color from the API or generate locally
  const color = await getRandomColor();

  // Paint the subdivision
  paintSubdivision(randomRow, randomCol, color);

  // Update the state and save it
  canvasState[randomRow * gridSize + randomCol] = color;
  saveCanvasState();
}

// Save the current canvas state to localStorage
function saveCanvasState() {
  localStorage.setItem('canvasState', JSON.stringify(canvasState));
}

// Load the canvas state from localStorage
function loadCanvasState() {
  const savedState = JSON.parse(localStorage.getItem('canvasState'));
  if (savedState) {
    canvasState = savedState;
    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const color = canvasState[row * gridSize + col];
        if (color) {
          paintSubdivision(row, col, color);
        }
      }
    }
  }
}

// Initially paint all cells in a default color
function initializeCanvas() {
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      ctx.fillStyle = '#ffffff'; // White background
      ctx.fillRect(col * cellWidth, row * cellHeight, cellWidth, cellHeight);
    }
  }
}

// Function to draw the current local time and date in the bottom-right corner
function drawTimeAndDate() {
  const now = new Date(); // Local date and time
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const customDate = `${year}${month}${day}`; // Custom date format: DD/MM/YYYY
  const timeString = `${hours}${minutes}${seconds}`; // Time in HH:MM:SS
  const dateTimeString = `${customDate}${timeString}`; // Date and time in one line

  // Set the style for the time and date text
  ctx.font = 'bold 36px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = 'rgba(128, 128, 128, 0.8)';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  // Clear the area where the time and date will be drawn
  ctx.clearRect(canvas.width - 480, canvas.height - 60, 480, 60);

  // Draw the combined custom date and time in the bottom-right corner
  ctx.fillText(dateTimeString, canvas.width - 20, canvas.height - 20);
}

// Continuously update the canvas to display the current time and date
function updateCanvas() {
  drawTimeAndDate();
}

// Resize the canvas to fill the screen and adapt when the window is resized
window.addEventListener('resize', resizeCanvas);

// Initialize the canvas for the first time
resizeCanvas();

// Change a subdivision color every 5 seconds
setInterval(paintRandomSubdivision, 1000);

// Update the time every second
setInterval(updateCanvas, 1000);
