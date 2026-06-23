const jwt = require("jsonwebtoken");

// Middleware to check for valid JWT and extract user info
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info (id, email, role) to request
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token." });
  }
}

// Middleware to allow only admin users
function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required." });
  }
  next();
}

module.exports = {
  authenticate,
  requireAdmin,
};
