document.addEventListener("DOMContentLoaded", () => {
  // ======= Flash Message Auto-Dismiss =======
  const flash = document.querySelector(".alert");
  if (flash) {
    setTimeout(() => {
      flash.style.opacity = "0";
      setTimeout(() => flash.remove(), 500);
    }, 3000);
  }

  // ======= Mobile Navbar Toggle (if needed) =======
  const toggleBtn = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener("click", () => {
      navMenu.classList.toggle("show");
    });
  }

  // ======= Confirm Delete (for admin) =======
  const deleteButtons = document.querySelectorAll(".delete-btn");
  deleteButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (!confirm("Are you sure you want to delete this?")) {
        e.preventDefault();
      }
    });
  });

  // ======= Date Input Min Restriction for Auction End Time =======
  const endInput = document.getElementById("end_time");
  if (endInput) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset()); // for local timezone
    endInput.min = now.toISOString().slice(0, 16); // 'YYYY-MM-DDTHH:MM'
  }
});
