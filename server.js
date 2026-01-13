const express = require('express');
const cors = require('cors');
const path = require('path');
const DataPipeline = require('./dataPipeline');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.static(path.join(__dirname))); // Serve static files from root

const dataPipeline = new DataPipeline(path.join(__dirname, 'data'));

// Endpoint to get the next chunk of placement data
app.get('/api/placements', async (req, res) => {
  try {
    const chunk = await dataPipeline.getNextChunk(500); // Adjust chunk size as needed
    res.json(chunk);
  } catch (err) {
    console.error('Error fetching placements:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
