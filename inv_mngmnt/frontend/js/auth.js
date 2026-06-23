document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form");
  const isLogin = window.location.pathname.includes("login");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = form.email.value;
    const password = form.password.value;
    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const fullUrl = `http://localhost:3000${endpoint}`;

    try {
      const res = await fetch(fullUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Authentication failed");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        window.location.href = "dashboard.html";
      } else {
        alert("Registration successful! Please log in.");
        window.location.href = "login.html";
      }
    } catch (err) {
      alert("Network error. Try again later.");
    }
  });
});
