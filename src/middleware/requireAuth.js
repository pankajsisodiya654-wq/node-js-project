const jwt = require("jsonwebtoken");

/*
 * Integration contract:
 * Deepak's login API should sign its JWT with the same JWT_SECRET and include
 * the user's MongoDB id in one of these payload fields:
 * userId, id, _id, or sub.
 *
 * If his token uses a different field or secret, update this middleware to
 * match his actual authentication implementation.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Authentication token required" });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: "JWT_SECRET is not configured" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const userId = payload.userId || payload.id || payload._id || payload.sub;

    if (!userId) {
      return res.status(401).json({
        message: "Token does not contain a user id. Match this middleware to Deepak's JWT payload."
      });
    }

    req.user = { id: String(userId), payload };
    next();
  } catch (_error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = requireAuth;
