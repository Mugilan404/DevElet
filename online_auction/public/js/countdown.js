// ========== Countdown Timer Utility ==========
function startCountdown(endTimeString, elementId) {
  const countdownElement = document.getElementById(elementId);
  if (!countdownElement) return;

  const endTime = new Date(endTimeString).getTime();

  const timer = setInterval(() => {
    const now = new Date().getTime();
    const distance = endTime - now;

    if (distance <= 0) {
      clearInterval(timer);
      countdownElement.innerText = "Auction ended";
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((distance / (1000 * 60)) % 60);
    const seconds = Math.floor((distance / 1000) % 60);

    countdownElement.innerText = 
      `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }, 1000);
}
