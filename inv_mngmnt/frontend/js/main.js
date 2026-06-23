// ✅ Check if user is logged in
function isLoggedIn() {
  return !!localStorage.getItem('token');
}

// ✅ Protect any page that requires login
function protectPage() {
  if (!isLoggedIn()) {
    alert('Please login to continue.');
    window.location.href = 'login.html';
  }
}

// ✅ Log out the user and redirect
function logout() {
  localStorage.removeItem('token');
  window.location.href = 'login.html';
}

// ✅ Toast notification (Bootstrap 5)
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast align-items-center text-white bg-${type} border-0 position-fixed bottom-0 end-0 m-3`;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('aria-live', 'assertive');
  toast.setAttribute('aria-atomic', 'true');
  toast.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
    </div>
  `;
  document.body.appendChild(toast);
  const bsToast = new bootstrap.Toast(toast);
  bsToast.show();

  // Remove toast from DOM after it disappears
  toast.addEventListener('hidden.bs.toast', () => toast.remove());
}

// ✅ Fetch wrapper with token auth
async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    }
  });
  return res;
}

// ✅ Currency formatting (₹ symbol)
function formatCurrency(num) {
  const value = parseFloat(num);
  if (isNaN(value)) return "₹0.00";
  return `₹${value.toFixed(2)}`;
}
