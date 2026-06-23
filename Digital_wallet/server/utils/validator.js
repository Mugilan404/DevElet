module.exports = {
  validateUsername,
  validatePassword,
  validatePIN,
  validateAmount,
  validateTransferInput,
};

// 🔤 Username: non-empty, 3+ chars
function validateUsername(username) {
  return typeof username === 'string' && username.trim().length >= 3;
}

// 🔐 Password: minimum 6 chars
function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6;
}

// 🔢 PIN: must be 4 digits
function validatePIN(pin) {
  return /^\d{4}$/.test(pin);
}

// 💰 Amount: must be a positive number
function validateAmount(amount) {
  return !isNaN(amount) && parseFloat(amount) > 0;
}

// 🔁 Validate Transfer Input
function validateTransferInput({ toUsername, amount }) {
  return (
    typeof toUsername === 'string' &&
    validateUsername(toUsername) &&
    validateAmount(amount)
  );
}
