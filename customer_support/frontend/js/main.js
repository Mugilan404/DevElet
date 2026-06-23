// Check if user is logged in
function isLoggedIn() {
  return !!localStorage.getItem('token');
}

// Logout
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  window.location.href = 'login.html';
}

// Redirect if not authenticated
function protectPage(role) {
  if (!isLoggedIn()) {
    alert("Please log in first.");
    window.location.href = "login.html";
    return;
  }

  if (role && localStorage.getItem('role') !== role) {
    alert("Unauthorized access.");
    window.location.href = "login.html";
  }
}

// Format Ticket Status Display
function formatStatus(status) {
  switch (status) {
    case "open":
      return `<span class="badge bg-warning text-dark">Open</span>`;
    case "in-progress":
      return `<span class="badge bg-info text-dark">In Progress</span>`;
    case "resolved":
      return `<span class="badge bg-success">Resolved</span>`;
    default:
      return `<span class="badge bg-secondary">Unknown</span>`;
  }
}

// Submit new ticket
async function submitTicket(e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const issue = document.getElementById("issue").value.trim();

  if (!name || !email || !phone || !issue) {
    alert("All fields are required.");
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, phone, issue })
    });

    const data = await res.json();
    if (res.ok) {
      alert(`Ticket created successfully! Your Ticket ID: ${data.ticket_id || data.id}`);
      window.location.reload();
    } else {
      console.error("Ticket Submission Error:", data);
      alert(data.message || "Ticket creation failed.");
    }
  } catch (err) {
    console.error("Network Error:", err);
    alert("Network error. Please try again later.");
  }
}

// Load tickets for user
async function loadUserTickets() {
  const token = localStorage.getItem("token");

  try {
    const res = await fetch("http://localhost:3000/api/my-tickets", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    const tableBody = document.getElementById("ticketBody");
    tableBody.innerHTML = "";

    if (!data || data.length === 0) {
      tableBody.innerHTML = "<tr><td colspan='5' class='text-center'>No tickets found.</td></tr>";
      return;
    }

    data.forEach((ticket, index) => {
      const row = `
        <tr>
          <td>${index + 1}</td>
          <td>${ticket.issue}</td>
          <td>${ticket.created_at}</td>
          <td>${formatStatus(ticket.status)}</td>
          <td>${ticket.ticket_id || ticket.id}</td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });
  } catch (err) {
    console.error("Failed to load user tickets:", err);
    alert("Could not load tickets.");
  }
}

// Load all tickets for admin
async function loadAdminTickets() {
  const token = localStorage.getItem("token");

  try {
    const res = await fetch("http://localhost:3000/api/all-tickets", {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    const tableBody = document.getElementById("ticketBody");
    tableBody.innerHTML = "";

    if (!data || data.length === 0) {
      tableBody.innerHTML = "<tr><td colspan='6' class='text-center'>No tickets found.</td></tr>";
      return;
    }

    data.forEach((ticket, index) => {
      const row = `
        <tr>
          <td>${index + 1}</td>
          <td>${ticket.name}</td>
          <td>${ticket.issue}</td>
          <td>${ticket.created_at}</td>
          <td>
            <select class="form-select form-select-sm" onchange="updateStatus('${ticket.ticket_id || ticket.id}', this.value)">
              <option value="open" ${ticket.status === "open" ? "selected" : ""}>Open</option>
              <option value="in-progress" ${ticket.status === "in-progress" ? "selected" : ""}>In Progress</option>
              <option value="resolved" ${ticket.status === "resolved" ? "selected" : ""}>Resolved</option>
            </select>
          </td>
          <td>${ticket.ticket_id || ticket.id}</td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });
  } catch (err) {
    console.error("Failed to load admin tickets:", err);
    alert("Could not load admin tickets.");
  }
}

// Update ticket status (Admin)
async function updateStatus(ticketId, newStatus) {
  const token = localStorage.getItem("token");

  try {
    const res = await fetch(`http://localhost:3000/api/update-status/${ticketId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status: newStatus })
    });

    const result = await res.json();
    alert(result.message || (res.ok ? "Status updated." : "Failed to update status."));
  } catch (err) {
    console.error("Update Status Error:", err);
    alert("Failed to update ticket status.");
  }
}
// Register a new user
async function registerUser(e) {
  e.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const contact = document.getElementById("contact").value.trim();
  const password = document.getElementById("password").value.trim();
  const role = document.getElementById("role").value;

  if (!name || !email || !contact || !password || !role) {
    alert("All fields are required.");
    return;
  }

  try {
    const response = await fetch("http://localhost:3000/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, contact, password, role })
    });

    const data = await response.json();

    if (response.ok) {
      alert("Registration successful! Redirecting to login.");
      window.location.href = "login.html";
    } else {
      console.error("Registration Error:", data);
      alert(data.message || "Registration failed.");
    }
  } catch (err) {
    console.error("Network Error:", err);
    alert("Could not register. Please try again later.");
  }
}
