const jwt = require("jsonwebtoken");
const prisma = require("../prisma");

exports.auth = (req, res, next) => {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Login required" });
  }
};

exports.admin = async (req, res, next) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (user?.role !== "ADMIN")
    return res.status(403).json({ error: "Admin only" });
  next();
};
