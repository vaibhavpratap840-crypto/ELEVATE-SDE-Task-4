const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "credvault_dev_secret_key";

function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Access denied. Please login as admin.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Session expired or invalid token. Please login again.",
    });
  }
}

module.exports = { authenticateAdmin, JWT_SECRET };
