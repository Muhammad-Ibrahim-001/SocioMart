/**
 * Determines if a shop is currently open based on its operating hours and vacation status.
 */
export function isShopOpen(openingTime: string, closingTime: string, isAcceptingOrders: boolean = true): 'open' | 'closed' | 'paused' {
  if (!isAcceptingOrders) return 'paused';
  if (!openingTime || !closingTime) return 'open';

  const now = new Date();
  const currentSeconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  const parseTime = (timeStr: string) => {
    // Handle cases where time might be a full ISO string or already HH:mm:ss
    const time = timeStr.includes('T') ? timeStr.split('T')[1] : timeStr;
    const [h, m, s] = time.split(':').map(Number);
    return h * 3600 + m * 60 + (s || 0);
  };

  const openSeconds = parseTime(openingTime);
  const closeSeconds = parseTime(closingTime);

  let isOpen = false;
  if (closeSeconds > openSeconds) {
    isOpen = currentSeconds >= openSeconds && currentSeconds <= closeSeconds;
  } else {
    // Overnight case
    isOpen = currentSeconds >= openSeconds || currentSeconds <= closeSeconds;
  }

  return isOpen ? 'open' : 'closed';
}
