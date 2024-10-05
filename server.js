const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Enable CORS so the website can fetch the API
app.use(cors());

// Predefined sequence of colors for the /color-by-index route
const colorSequence = ['#FF5733', '#33FF57', '#3357FF', '#F7DC6F', '#9B59B6', '#E74C3C', '#1ABC9C'];

// Function to generate a random color in hex format
function generateRandomColor() {
  const randomColor = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
  return randomColor;
}

// Function to return a color based on an index from the sequence
function getColorByIndex(index) {
  const colorsLength = colorSequence.length;
  // Modulo to wrap around the sequence if the index exceeds the array length
  const validIndex = index % colorsLength;
  return colorSequence[validIndex];
}

// Route 1: Returns a random color
app.get('/random-color', (req, res) => {
  const color = generateRandomColor(); // Generate a random color
  console.log(`Returning random color ${color}`);
  res.json({ color }); // Send the color as a JSON response
});

// Route 2: Returns a color based on an index
app.get('/color-by-index', (req, res) => {
  const { index } = req.query; // Extract the index from the query parameter
  const numericIndex = parseInt(index, 10); // Convert the index to a number

  // Validate the index (must be a valid number)
  if (isNaN(numericIndex) || numericIndex < 0) {
    return res.status(400).json({ error: 'Invalid index. Please provide a valid number.' });
  }

  // Get the color from the sequence based on the index
  const color = getColorByIndex(numericIndex);
  console.log(`Returning sequence color ${color}`);
  res.json({ color }); // Send the color as a JSON response
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
