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
  if (!openingTime || !closingTime) return true;

  const nowSeconds = currentTime.getHours() * 3600 + currentTime.getMinutes() * 60 + currentTime.getSeconds();
  
  const parseToSeconds = (time) => {
    if (time instanceof Date) {
      return time.getHours() * 3600 + time.getMinutes() * 60 + time.getSeconds();
    }
    if (typeof time === 'string') {
      // Handles HH:mm:ss or HH:mm
      const parts = time.split(':').map(Number);
      const h = parts[0] || 0;
      const m = parts[1] || 0;
      const s = parts[2] || 0;
      return h * 3600 + m * 60 + s;
    }
    return 0;
  };

  const openSeconds = parseToSeconds(openingTime);
  const closeSeconds = parseToSeconds(closingTime);

  if (closeSeconds > openSeconds) {
    // Normal case (e.g., 09:00 to 22:00)
    return nowSeconds >= openSeconds && nowSeconds < closeSeconds;
  } else {
    // Overnight case (e.g., 22:00 to 04:00)
    return nowSeconds >= openSeconds || nowSeconds < closeSeconds;
  }
}
