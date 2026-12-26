const { redisClient } = require("../index");
const { httpError } = require("../utils/http");

// Rate limit login attempts: max 10 per 5 minutes per IP + company code
const loginRateLimiter = async (req, res, next) => {
  const { companyCode } = req.body;
  if (!companyCode?.trim()) return next();

  const key = `login:attempt:${req.ip}:${companyCode.trim().toLowerCase()}`;

  try {
    const attempts = await redisClient.incr(key);
    if (attempts === 1) {
      // Set 5-minute expiry on first attempt
      await redisClient.expire(key, 300);
    }
    if (attempts > 10) {
      throw httpError(429, "Too many login attempts. Please try again later.");
    }
  } catch (err) {
    if (err.status === 429) return next(err);
    // Log but don't block - fail open
    console.error("Rate limit error:", err.message);
  }

  next();
};

module.exports = { loginRateLimiter };