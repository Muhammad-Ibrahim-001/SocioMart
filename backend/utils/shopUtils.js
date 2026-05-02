/**
 * Determines if a shop is currently open based on its operating hours.
 * Handles overnight shifts (e.g., 22:00 to 04:00).
 * 
 * @param {string} openingTime - HH:mm:ss format
 * @param {string} closingTime - HH:mm:ss format
 * @param {Date} [currentTime] - Optional Date object for testing
 * @returns {boolean}
 */
export function isShopOpen(openingTime, closingTime, currentTime = new Date()) {
  if (!openingTime || !closingTime) return true; // Default to open if not specified

  const now = currentTime.getHours() * 3600 + currentTime.getMinutes() * 60 + currentTime.getSeconds();
  
  // SQL Server TIME can be a string or a Date object depending on driver config
  // We normalize to HH:mm:ss string for splitting
  let oStr = typeof openingTime === 'string' ? openingTime : openingTime.toISOString().split('T')[1];
  let cStr = typeof closingTime === 'string' ? closingTime : closingTime.toISOString().split('T')[1];

  const [oH, oM, oS] = oStr.split(':').map(Number);
  const [cH, cM, cS] = cStr.split(':').map(Number);
  
  const openSeconds = oH * 3600 + oM * 60 + (oS || 0);
  const closeSeconds = cH * 3600 + cM * 60 + (cS || 0);

  if (closeSeconds > openSeconds) {
    // Normal case (e.g., 09:00 to 22:00)
    return now >= openSeconds && now <= closeSeconds;
  } else {
    // Overnight case (e.g., 22:00 to 04:00)
    return now >= openSeconds || now <= closeSeconds;
  }
}
