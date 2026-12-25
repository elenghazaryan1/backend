const prisma = require("../prisma");

exports.createOrder = async (req, res) => {
  const { productId, quantity } = req.body || {};
  if (
    !Number.isInteger(productId) ||
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    return res
      .status(400)
      .json({ error: "productId and quantity are required" });
  }
  const order = await prisma.$transaction(async (tx) => {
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
  if (!order)
    return res
      .status(400)
      .json({ error: "Product not found or not enough stock" });
  res.status(201).json(order);
};

exports.getMyOrders = async (req, res) => {
  res.json(
    await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
    }),
  );
};

exports.getOrders = async (req, res) => {
  res.json(
    await prisma.order.findMany({
      include: { items: true, user: { select: { name: true, email: true } } },
    }),
  );
};
