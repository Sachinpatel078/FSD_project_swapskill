const jwt = require("jsonwebtoken");
const { users } = require("../data/store");

function authenticate(req, res, next) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.substring(7)
    : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue."
    });
  }

  try {
    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET || "development_secret_change_before_deployment"
    );

    const user = users.find((item) => item.id === payload.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User session not found. Please log in again."
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired login token."
    });
  }
}

module.exports = authenticate;