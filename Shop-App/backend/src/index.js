const express = require("express");
const bcrypt = require("../controllers/node_modules/bcryptjs/umd");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();
const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error("JWT_SECRET is missing");

app.use(express.json());

const fail = (res, status, error) => res.status(status).json({ error });

function auth(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    fail(res, 401, "Login required");
  }
}

async function admin(req, res, next) {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (user?.role !== "ADMIN") return fail(res, 403, "Admin only");
  next();
}

app.get("/", (req, res) =>
  res.json({ message: "Shop API", products: "/api/products" }),
);

app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || typeof password !== "string" || password.length < 6) {
    return fail(res, 400, "name, email, password (min 6) are required");
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, password: hash },
  });
  res.status(201).json({ id: user.id, name: user.name, email: user.email });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return fail(res, 400, "email and password are required");
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return fail(res, 401, "Wrong email or password");
  }
  res.json({ token: jwt.sign({ id: user.id }, SECRET, { expiresIn: "1d" }) });
});

// ---- Ապրանքներ ----
function readProduct(body = {}) {
  const { name, description, price, stock } = body;
  if (!name || !(Number(price) > 0) || !Number.isInteger(stock) || stock < 0)
    return null;
  return { name, description, price, stock };
}

app.get("/api/products", async (req, res) => {
  res.json(await prisma.product.findMany());
});

app.get("/api/products/:id", async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: Number(req.params.id) || 0 },
  });
  if (!product) return fail(res, 404, "Product not found");
  res.json(product);
});

app.post("/api/products", auth, admin, async (req, res) => {
  const data = readProduct(req.body);
  if (!data) return fail(res, 400, "name, price, stock are required");
  res.status(201).json(await prisma.product.create({ data }));
});

app.put("/api/products/:id", auth, admin, async (req, res) => {
  const data = readProduct(req.body);
  if (!data) return fail(res, 400, "name, price, stock are required");
  res.json(
    await prisma.product.update({
      where: { id: Number(req.params.id) || 0 },
      data,
    }),
  );
});

app.delete("/api/products/:id", auth, admin, async (req, res) => {
  await prisma.product.delete({ where: { id: Number(req.params.id) || 0 } });
  res.status(204).end();
});

// ---- Պատվերներ ----
app.post("/api/orders", auth, async (req, res) => {
  const { productId, quantity } = req.body || {};
  if (
    !Number.isInteger(productId) ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    return fail(res, 400, "productId and quantity are required");
  }
  const order = await prisma.$transaction(async (tx) => {
    // պակասեցնում ենք միայն եթե պահեստում բավարար քանակ կա
    const { count } = await tx.product.updateMany({
      where: { id: productId, stock: { gte: quantity } },
      data: { stock: { decrement: quantity } },
    });
    if (count === 0) return null;
    const product = await tx.product.findUnique({ where: { id: productId } });
    return tx.order.create({
      data: {
        userId: req.user.id,
        items: { create: { productId, quantity, price: product.price } },
      },
      include: { items: true },
    });
  });
  if (!order) return fail(res, 400, "Product not found or not enough stock");
  res.status(201).json(order);
});

app.get("/api/orders/my", auth, async (req, res) => {
  res.json(
    await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
    }),
  );
});

app.get("/api/orders", auth, admin, async (req, res) => {
  res.json(
    await prisma.order.findMany({
      include: { items: true, user: { select: { name: true, email: true } } },
    }),
  );
});

app.use((req, res) => fail(res, 404, "Not found"));
app.use((err, req, res, next) => {
  if (err.code === "P2002") return fail(res, 409, "Email already exists");
  if (err.code === "P2025") return fail(res, 404, "Not found");
  if (err.code === "P2003") return fail(res, 409, "Product is used in orders");
  console.error(err);
  fail(res, err.status || 500, err.status ? err.message : "Server error");
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on port ${port}`));
