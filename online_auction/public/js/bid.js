
// ========== Bidding functionality ==========
document.addEventListener("DOMContentLoaded", () => {
  const bidForm = document.getElementById("bid-form");
  const bidInput = document.getElementById("bid-amount");
  const itemId = document.getElementById("item-id")?.value;
  const bidMessage = document.getElementById("bid-message");

  if (bidForm && itemId) {
    bidForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const bidAmount = parseFloat(bidInput.value);
      if (!bidAmount || bidAmount <= 0) {
        showMessage("Enter a valid bid amount.", "danger");
        return;
      }

      try {
        const response = await fetch("/bids/place", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ item_id: itemId, bid_amount: bidAmount }),
        });

        const data = await response.json();

        if (response.ok) {
          showMessage("Bid placed successfully!", "success");
          setTimeout(() => location.reload(), 1500);
        } else {
          showMessage(data.message || "Bid failed.", "danger");
        }
      } catch (err) {
        console.error("Bid error:", err);
        showMessage("Error placing bid. Try again.", "danger");
      }
    });
  }

  function showMessage(msg, type = "info") {
    if (bidMessage) {
      bidMessage.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
    }
  }
});

// ========== Countdown Timer ==========
function startCountdown(endTimeStr, displayElementId) {
  const countdownEl = document.getElementById(displayElementId);
  const endTime = new Date(endTimeStr).getTime();

  const timer = setInterval(() => {
    const now = new Date().getTime();
    const distance = endTime - now;

    if (distance <= 0) {
      clearInterval(timer);
      if (countdownEl) countdownEl.innerText = "Auction ended";
      return;
    }

    const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((distance / (1000 * 60)) % 60);
    const seconds = Math.floor((distance / 1000) % 60);

    if (countdownEl) {
      countdownEl.innerText = `${hours}h ${minutes}m ${seconds}s`;
    }
  }, 1000);
}
