export function requireApiKey(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  const expectedKey = process.env.API_KEY || "dev-key";

  if (apiKey !== expectedKey) {
    return res.status(401).json({
      error: "Missing or invalid API key",
    });
  }

  next();
}
