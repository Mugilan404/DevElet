document.addEventListener('DOMContentLoaded', () => {
  const transactionTable = document.getElementById('transaction-table-body');
  const status = document.getElementById('status');

  // Get JWT token from localStorage
  const token = localStorage.getItem('token');
  if (!token) {
    alert('You are not logged in!');
    window.location.href = 'login.html';
    return;
  }

  fetch('/api/wallet/transactions', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  .then(response => {
    if (!response.ok) throw new Error('Failed to fetch transactions');
    return response.json();
  })
  .then(data => {
    const transactions = data.transactions;

    if (transactions.length === 0) {
      status.textContent = 'No transactions found.';
      return;
    }

    transactions.forEach(txn => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${capitalize(txn.type)}</td>
        <td>${txn.amount.toFixed(2)}</td>
        <td>${txn.partner}</td>
        <td>${new Date(txn.date).toLocaleString()}</td>
      `;
      transactionTable.appendChild(row);
    });
  })
  .catch(err => {
    console.error(err);
    status.textContent = 'Error fetching transactions.';
  });
});

// Utility
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
