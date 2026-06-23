// auth.js

// ==========================
// REGISTER HANDLER
// ==========================
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const contact = document.getElementById('contact').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const confirmPassword = document.getElementById('confirmPassword').value.trim();
  const registerMessage = document.getElementById('registerMessage');

  if (password !== confirmPassword) {
    registerMessage.textContent = 'Passwords do not match.';
    return;
  }

  try {
    const response = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, contact })
    });

    const data = await response.json();

    if (response.ok) {
      alert('Registration successful! Redirecting to set your PIN...');
      localStorage.setItem('email', email); // temporarily store email for PIN setup
      window.location.href = 'set-pin.html';
    } else {
      registerMessage.textContent = data.error || 'Registration failed.';
    }
  } catch (error) {
    console.error(error);
    registerMessage.textContent = 'Server error. Please try again.';
  }
});

// ==========================
// LOGIN HANDLER
// ==========================
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const loginMessage = document.getElementById('loginMessage');

  try {
    const response = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (response.ok) {
      localStorage.setItem('token', data.token);
      window.location.href = 'dashboard.html';
    } else {
      loginMessage.textContent = data.error || 'Login failed.';
    }
  } catch (error) {
    console.error(error);
    loginMessage.textContent = 'Server error. Please try again.';
  }
});
