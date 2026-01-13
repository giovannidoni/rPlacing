const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d');
const gridSize = 1000;
let cellWidth, cellHeight;

// Initialize canvas state (1000x1000)
const canvasState = new Array(gridSize).fill(0).map(() => new Array(gridSize).fill('#FFFFFF'));

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  cellWidth = canvas.width / gridSize;
  cellHeight = canvas.height / gridSize;
  drawCanvas();
}

function drawCanvas() {
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Optimization: Only draw visible pixels? 
  // For now, draw all. Note: Drawing 1M rects every frame is slow.
  // We should only draw updates or draw onto an offscreen canvas.
  // But given standard canvas performance, let's just draw what we have when resized.
  // Actually, we should only draw invalidations.
  
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (canvasState[r][c] !== '#FFFFFF') {
        ctx.fillStyle = canvasState[r][c];
        ctx.fillRect(c * cellWidth, r * cellHeight, cellWidth, cellHeight);
      }
    }
  }
}

function updatePixel(x, y, color) {
  if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {
    canvasState[x][y] = color;
    // Draw immediately
    ctx.fillStyle = color;
    // Note: x is row (or col?), y is col (or row?)
    // In server.js: canvasState[position.row][position.col] = color
    // In data: { x: 42, y: 42 ... } 
    // Usually x is column, y is row in cartesian, but let's assume standard image coordinates:
    // x = horizontal (col), y = vertical (row).
    // The previous implementation had: canvasState[position.row][position.col]
    // And input data was mapped: row: x, col: y.
    // So x -> row, y -> col? That seems inverted for 'x,y' naming but let's match previous behavior if possible.
    // Previous: position: { row: x, col: y }
    // So input x is ROW, input y is COL.
    
    ctx.fillRect(y * cellWidth, x * cellHeight, cellWidth, cellHeight);
  }
}

async function fetchPlacements() {
  try {
    const response = await fetch('/api/placements');
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    
    // Process chunk
    if (Array.isArray(data) && data.length > 0) {
      data.forEach(item => {
        // Data format: { pixel_color, x, y, timestamp }
        // Mapping x to row, y to col based on previous server.js logic
        updatePixel(item.x, item.y, item.pixel_color);
      });
    }
  } catch (error) {
    console.error('Error fetching placements:', error);
  }
  
  // Schedule next poll
  setTimeout(fetchPlacements, 100); // 100ms delay between fetches
}

// Initial setup
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Initial draw
fetchPlacements(); // Start polling
