const express = require("express");
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing");

const app = express();
app.use(express.json());

app.get("/", (req, res) =>
  res.json({ message: "Shop API", products: "/api/products" }),
);
app.use("/api", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((err, req, res, next) => {
  if (err.code === "P2002")
    return res.status(409).json({ error: "Email already exists" });
  if (err.code === "P2025") return res.status(404).json({ error: "Not found" });
  if (err.code === "P2003")
    return res.status(409).json({ error: "Product is used in orders" });
  console.error(err);
  res
    .status(err.status || 500)
    .json({ error: err.status ? err.message : "Server error" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on port ${port}`));
