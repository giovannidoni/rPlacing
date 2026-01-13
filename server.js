const express = require('express');
const cors = require('cors');
const path = require('path');
const DataPipeline = require('./dataPipeline');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static(path.join(__dirname)));

// Configuration
const CONFIG = {
    timeWarpFactor: 100, 
    updateIntervalMs: 100,
};

// Global State
const gridSize = 1000;
const globalGrid = new Array(gridSize).fill(0).map(() => new Array(gridSize).fill('#FFFFFF'));
const dataPipeline = new DataPipeline(path.join(__dirname, 'data'));

let recentUpdates = [];
const MAX_RECENT_UPDATES = 5000;

let virtualTime = null; 

async function startServerLoop() {
    await dataPipeline.initialize();
    
    // Set virtual start time from first data point
    const firstTimestamp = dataPipeline.getCurrentTimestamp();
    virtualTime = firstTimestamp ? firstTimestamp * 1000 : Date.now();
    // rplace data timestamp check
    if (firstTimestamp < 2000000000) virtualTime = firstTimestamp * 1000;

    setInterval(async () => {
        // Advance time
        const dt = CONFIG.updateIntervalMs * CONFIG.timeWarpFactor;
        const nextVirtualTime = virtualTime + dt;
        
        let batch = [];
        let currentDataTime = virtualTime;
        
        // Fetch chunks until we catch up to virtual time
        let loops = 0;
        while (loops < 50) {
            const chunk = await dataPipeline.getNextChunk(1000);
            if (chunk.length === 0) break;
            
            const relevantItems = [];
            for (const item of chunk) {
                const itemTime = item.timestamp * 1000;
                
                // Keep if <= nextVirtualTime
                // In reality, we just consume sequentially.
                // If it's way ahead, we might want to stop, but dataPipeline is simple stream.
                // Let's just process.
                relevantItems.push(item);
            }
            
            batch = batch.concat(relevantItems);
            
             if (chunk.length > 0) {
                 const lastItem = chunk[chunk.length - 1];
                 currentDataTime = lastItem.timestamp * 1000;
             }
             
             if (currentDataTime > nextVirtualTime) break;
             loops++;
        }
        
        virtualTime = nextVirtualTime;

        // Apply to Global Grid
        batch.forEach(item => {
            if (item.x >= 0 && item.x < gridSize && item.y >= 0 && item.y < gridSize) {
                // Per valid spec: row is Y, col is X.
                // data item: {pixel_color, x, y}
                // We use item.y as ROW, item.x as COL to match script.js
                globalGrid[item.y][item.x] = item.pixel_color;
            }
        });

        // Add to recent updates
        if (batch.length > 0) {
            recentUpdates.push(...batch);
            if (recentUpdates.length > MAX_RECENT_UPDATES) {
                recentUpdates = recentUpdates.slice(recentUpdates.length - MAX_RECENT_UPDATES);
            }
        }
        
    }, CONFIG.updateIntervalMs);
}

startServerLoop();

// API: Get entire current grid state
app.get('/api/initial-state', (req, res) => {
    res.json({
        grid: globalGrid,
        timestamp: virtualTime
    });
});

// API: Get recent updates
app.get('/api/updates', (req, res) => {
    res.json(recentUpdates);
});

// Config Endpoint
app.get('/api/config', (req, res) => {
    res.json(CONFIG);
});

// Admin endpoint to set warp
app.post('/api/config/warp/:factor', (req, res) => {
    const factor = parseInt(req.params.factor);
    if (!isNaN(factor)) {
        CONFIG.timeWarpFactor = factor;
        res.json({ success: true, timeWarpFactor: CONFIG.timeWarpFactor });
    } else {
        res.status(400).json({ error: 'Invalid factor' });
    }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
