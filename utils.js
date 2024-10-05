// Function to draw the current local time and date in the bottom-right corner
function drawTimeAndDate(ctx, canvas) {
  const now = new Date(); // Local date and time
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = now.getFullYear();
  const customDate = `${year}${month}${day}`; // Custom date format: YYYYMMDD
  const timeString = `${hours}${minutes}${seconds}`; // Time in HHMMSS
  const dateTimeString = `${customDate}${timeString}`; // Date and time in one line

  // Set the style for the time and date text
  ctx.font = 'bold 36px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = 'rgba(128, 128, 128, 0.8)'; // Gray text with slight transparency
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  // Clear the area where the time and date will be drawn
  ctx.clearRect(canvas.width - 480, canvas.height - 60, 480, 60);

  // Draw the combined custom date and time in the bottom-right corner
  ctx.fillText(dateTimeString, canvas.width - 20, canvas.height - 20);
}
