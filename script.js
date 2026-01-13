const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d', { alpha: false });
const gridSize = 1000;
let scale = 1;
let userZoom = 1.0;

// Initialize canvas state
const canvasState = new Array(gridSize).fill(0).map(() => new Array(gridSize).fill('#FFFFFF'));

function drawFull() {
  // Clear with black
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Identity
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Apply rotation matrix
  // Apply rotation matrix
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  
  ctx.translate(cx, cy);
  // Rotate 90 degrees clockwise (PI/2)
  // If the user says it's not correct, maybe they meant the CONTENT needs to look upright but the SCREEN is transverse?
  // Or maybe coordinates are flipped visually.
  // The requirement was "rotated 90 degrees clockwise".
  // Standard math rotation is Counter Clockwise.
  // ctx.rotate takes radians. 
  // 90 deg = PI/2.
  // If we want CW, that's positive in canvas Y-down coordinates.
  
  // Let's try to ensure aspect ratio fits rotated.
  // If rotated 90 deg, the Grid Width aligns with Screen Height.
  // Grid Height aligns with Screen Width.
  
  ctx.rotate(90 * Math.PI / 180);
  ctx.scale(scale, scale);
  // Move to top-left of grid
  ctx.translate(-gridSize / 2, -gridSize / 2);

  // Draw pixels
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (canvasState[r][c] !== '#FFFFFF') {
        ctx.fillStyle = canvasState[r][c];
        // integer coordinates for crispness
        ctx.fillRect(Math.floor(c), Math.floor(r), 1, 1);
      }
    }
  }
  
  // Clean up: Reset transform
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

function updateLayout() {
   const screenWidth = window.innerWidth;
   const screenHeight = window.innerHeight;
   canvas.width = screenWidth;
   canvas.height = screenHeight;
   ctx.imageSmoothingEnabled = false;
   
   // Rotation logic: 
   // Grid 1000x1000 square.
   // Rotated: fits based on min dimension.
   // Since grid is square, orientation doesn't matter for scale calculation IF screens are rectangular?
   // Actually, if screen is 1920x1080.
   // Scale = min(1920/1000, 1080/1000) = 1.08.
   // If rotated, it takes 1000x1000 space? Yes.
   // BUT if grid was non-square (which it's not), it would matter.
   // Since 1000x1000 is square, rotated is also square.
   // So fitting logic is just min(w/g, h/g).
   
   const fitScale = Math.min(screenWidth / gridSize, screenHeight / gridSize);
   scale = fitScale * userZoom;
   
   drawFull();
}

document.getElementById('zoomIn').addEventListener('click', () => {
    userZoom *= 1.2;
    updateLayout();
});

document.getElementById('zoomOut').addEventListener('click', () => {
    userZoom /= 1.2;
    updateLayout();
});

function updatePixel(x, y, color) {
  if (x >= 0 && x < gridSize && y >= 0 && y < gridSize) {
    // Store in row-major format: [y][x]
    canvasState[y][x] = color;
    
    ctx.save();
    
    // START FROM IDENTITY - Fix double transform
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
    // Re-apply full transform
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    ctx.translate(cx, cy);
    // Rotate 90 degrees (CCW)
    ctx.rotate(90 * Math.PI / 180);
    ctx.scale(scale, scale);
    ctx.translate(-gridSize / 2, -gridSize / 2);
    
    ctx.fillStyle = color;
    // Draw at (x, y). Note: drawFull uses r(y), c(x) -> fillRect(c, r) = fillRect(x, y)
    // So fillRect(x, y) is correct.
    ctx.fillRect(Math.floor(x), Math.floor(y), 1, 1);
    
    ctx.restore();
  }
}


async function loadInitialState() {
    try {
        const response = await fetch('/api/initial-state');
        if (!response.ok) throw new Error('Failed to load initial state');
        const data = await response.json();
        
        // data.grid is 1000x1000 array of colors
        if (data.grid) {
            for(let y=0; y<gridSize; y++) {
                for(let x=0; x<gridSize; x++) {
                    canvasState[y][x] = data.grid[y][x];
                }
            }
            drawFull();
        }
        if (data.timestamp) {
            lastReceivedTimestamp = data.timestamp;
            console.log("Initial state loaded at timestamp:", lastReceivedTimestamp);
        }
    } catch (e) {
        console.error("Error loading initial state", e);
    }
}

let lastReceivedTimestamp = 0;

async function fetchUpdates() {
  try {
    const url = lastReceivedTimestamp > 0 
        ? `/api/updates?since=${lastReceivedTimestamp}` 
        : '/api/updates';
        
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network response was not ok');
    const data = await response.json();
    
    // Handle Synchronization Reset
    if (data.reset) {
        console.warn('Server signaled reset due to synchronization drift. Reloading state...');
        await loadInitialState();
        return;
    }

    if (Array.isArray(data) && data.length > 0) {
      let maxTime = lastReceivedTimestamp;
      
      data.forEach(item => {
        updatePixel(item.x, item.y, item.pixel_color);
        // Track max timestamp (in ms)
        const itemTime = item.timestamp * 1000;
        if (itemTime > maxTime) maxTime = itemTime;
      });
      
      lastReceivedTimestamp = maxTime;
    }
  } catch (error) {
    console.error('Error fetching updates:', error);
  }
  
  setTimeout(fetchUpdates, 200);
}

// Initial setup
window.addEventListener('resize', updateLayout);
updateLayout();

// Start
loadInitialState().then(() => {
    fetchUpdates();
});
