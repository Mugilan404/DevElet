// middleware/authMiddleware.js
module.exports = {
  isAuthenticated: (req, res, next) => {
    if (req.session && req.session.user) return next();
    return res.status(401).json({ message: "Unauthorized" });
  },

  isAdmin: (req, res, next) => {
    if (req.session && req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    return res.status(403).json({ message: "Forbidden: Admins only" });
  },
};
