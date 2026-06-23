const jwt = require('jsonwebtoken');
const SECRET = 'wallet_secret'; // In production, store this in .env

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  jwt.verify(token, SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token.' });

    req.user = user; // Inject user data into the request
    next();
  });
}

module.exports = authenticateToken;
