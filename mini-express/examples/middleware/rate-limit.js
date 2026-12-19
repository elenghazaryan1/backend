export function rateLimit({ max, windowMs }) {
  const requests = new Map();

  return function (req, res, next) {
    const ip = req.socket.remoteAddress;
    const now = Date.now();

    let record = requests.get(ip);

    if (!record || now - record.start >= windowMs) {
      record = {
        start: now,
        count: 0,
      };
    }

    record.count++;
    requests.set(ip, record);

    if (record.count > max) {
      const retryAfter = Math.ceil((record.start + windowMs - now) / 1000);

      res.setHeader("Retry-After", retryAfter);

      return res.status(429).json({
        error: "Too many requests",
      });
    }

    next();
  };
}
