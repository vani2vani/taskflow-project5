const jwt = require("jsonwebtoken");

/**
 * Signs a JWT containing the user's id, valid for 30 days.
 * The frontend stores this and sends it back on every request in the
 * Authorization header as "Bearer <token>".
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

module.exports = generateToken;
