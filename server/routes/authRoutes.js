const express = require("express");
const router = express.Router();
const auth = require("../controllers/authControllers");
const { authenticate } = require("../middlewares/authMiddleware");
const { loginRateLimiter } = require("../middlewares/rateLimiter");

router.post("/register-tenant", auth.registerTenant);
router.post("/login", loginRateLimiter, auth.login);
router.get("/me", authenticate, auth.me);

module.exports = router;
