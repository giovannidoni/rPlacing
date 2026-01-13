const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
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
const STATE_FILE = path.join(__dirname, 'server_state.json');

let virtualTime = null; 

function saveState() {
    const state = {
        virtualTime,
        pipelineState: dataPipeline.getState()
    };
    try {
        fs.writeFileSync(STATE_FILE, JSON.stringify(state));
        // console.log('State saved'); // Too noisy
    } catch (e) {
        console.error('Failed to save state:', e);
    }
}

function loadState() {
    try {
        if (fs.existsSync(STATE_FILE)) {
            const data = fs.readFileSync(STATE_FILE, 'utf8');
            const state = JSON.parse(data);
            if (state.virtualTime && state.pipelineState) {
                virtualTime = state.virtualTime;
                dataPipeline.setState(state.pipelineState);
                console.log('State loaded. Resuming from virtual time:', virtualTime);
                return true;
            }
        }
    } catch (e) {
        console.error('Failed to load state:', e);
    }
    return false;
}

// Save on exit
process.on('SIGINT', () => {
    console.log('Saving state and exiting...');
    saveState();
    process.exit();
});

// Auto-save
setInterval(saveState, 5000);

async function startServerLoop() {
    await dataPipeline.initialize();
    
    // Attempt to load state
    if (!loadState()) {
        // Set virtual start time from first data point if no state
        const firstTimestamp = dataPipeline.getCurrentTimestamp();
        virtualTime = firstTimestamp ? firstTimestamp * 1000 : Date.now();
        // rplace data timestamp check
        if (firstTimestamp < 2000000000) virtualTime = firstTimestamp * 1000;
    }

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
                
                // LOOP DETECTION
                // If itemTime is significantly older than virtualTime (e.g. > 1 minute behind), implies loop
                // But data isn't perfectly sorted? It IS sorted by files.
                // Assuming loop if time drops backward.
                if (virtualTime - itemTime > 60000) { // 1 minute buffer
                     console.log('Loop detected! Resetting simulation state.');
                     virtualTime = itemTime;
                     // Clear state for clean loop
                     recentUpdates = [];
                     // Optional: Clear grid if you want a blank slate
                     // globalGrid.forEach(row => row.fill('#FFFFFF')); 
                     // For r/place, let's just keep overwritten pixels or clear?
                     // User's issue "state not evolving smoothly" -> maybe old pixels stuck?
                     // Let's clear to be safe and perfectly synced.
                     for(let r=0; r<gridSize; r++) globalGrid[r].fill('#FFFFFF');
                     
                     // Reset nextVirtualTime to avoid catching up
                     // We break efficiently to restart loop with new virtualTime
                     break; 
                }
                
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
        const transformedBatch = [];
        
        batch.forEach(item => {
            if (item.x >= 0 && item.x < gridSize && item.y >= 0 && item.y < gridSize) {
                // Coordinate Transform: 90 degrees (CCW)
                // (x, y) -> (y, 999 - x)
                const transformedX = item.y;
                const transformedY = (gridSize - 1) - item.x;
                
                // Store in global grid
                globalGrid[transformedY][transformedX] = item.pixel_color;
                
                // Push transformed item to updates
                // Clone item to avoid mutating original batch if used elsewhere (it's not)
                transformedBatch.push({
                    ...item,
                    x: transformedX,
                    y: transformedY
                });
            }
        });

        // Add to recent updates
        if (transformedBatch.length > 0) {
            recentUpdates.push(...transformedBatch);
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
// Supports ?since=<timestamp> to get updates after that time
app.get('/api/updates', (req, res) => {
    const since = req.query.since ? parseInt(req.query.since) : null;
    
    if (since !== null && !isNaN(since)) {
        // Filter updates newer than 'since'
        // Also handling the case where 'since' is from a previous loop (very large) 
        // and current updates are small. In that case, we return everything (or everything > 0).
        
        // If since > virtualTime (future/old loop), just return all?
        // Or if we have a robust ID system? We don't. We use timestamps.
        
        // Simple logic: return updates where timestamp > since.
        // If 'since' is from old loop (e.g. year 2023) and we are back to 2022, 
        // nothing will match. 
        // Client sees empty updates. 
        // Client should detect this? 
        
        // Better: client tracks if it gets nothing for a while?
        
        // Let's refine: If 'since' > virtualTime + buffer, assume synchronization lost => send everything.
        if (since > virtualTime + 10000) {
             res.json(recentUpdates);
             return;
        }

        const filtered = recentUpdates.filter(u => (u.timestamp * 1000) > since);
        res.json(filtered);
    } else {
        res.json(recentUpdates);
    }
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
