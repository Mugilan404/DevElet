// Utility to get token
function getToken() {
  return localStorage.getItem('token');
}

// Check if user is logged in
function ensureAuthenticated() {
  const token = getToken();
  if (!token) {
    alert("You must be logged in to access this page.");
    window.location.href = 'login.html';
  }
}

// Logout function
function logout() {
  localStorage.removeItem('token');
  window.location.href = 'login.html';
}

// Attach logout button handler (if present)
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', logout);
  }
});

// Format currency (e.g., 1000.5 -> ₹1,000.50)
function formatCurrency(amount) {
  return `₹${parseFloat(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

// Enable/disable submit button based on password match
function setupPasswordMatchCheck(pwdFieldId, confirmPwdFieldId, submitBtnId) {
  const pwd = document.getElementById(pwdFieldId);
  const confirm = document.getElementById(confirmPwdFieldId);
  const btn = document.getElementById(submitBtnId);

  function checkMatch() {
    if (pwd.value && confirm.value && pwd.value === confirm.value) {
      confirm.classList.remove('is-invalid');
      confirm.classList.add('is-valid');
      btn.disabled = false;
    } else {
      confirm.classList.add('is-invalid');
      confirm.classList.remove('is-valid');
      btn.disabled = true;
    }
  }

  if (pwd && confirm && btn) {
    pwd.addEventListener('input', checkMatch);
    confirm.addEventListener('input', checkMatch);
  }
}

// Fetch and display balance
function displayBalance(balanceElementId) {
  const token = getToken();
  if (!token) return;

  fetch('/api/wallet/balance', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
    .then(res => res.json())
    .then(data => {
      const el = document.getElementById(balanceElementId);
      if (el && data.balance !== undefined) {
        el.textContent = formatCurrency(data.balance);
      }
    })
    .catch(err => console.error("Error fetching balance:", err));
}
