const prisma = require('../prisma');

function readProduct(body = {}) {
  const { name, description, price, stock } = body;
  if (!name || !(Number(price) > 0) || !Number.isInteger(stock) || stock < 0)
    return null;
  return { name, description, price, stock };
}

const getId = (req) => Number(req.params.id) || 0;
const badInput = (res) =>
  res.status(400).json({ error: "name, price, stock are required" });

exports.getProducts = async (req, res) => {
  res.json(await prisma.product.findMany());
};

exports.getProduct = async (req, res) => {
  const product = await prisma.product.findUnique({
    where: { id: getId(req) },
  });
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
};

exports.createProduct = async (req, res) => {
  const data = readProduct(req.body);
  if (!data) return badInput(res);
  res.status(201).json(await prisma.product.create({ data }));
};

exports.updateProduct = async (req, res) => {
  const data = readProduct(req.body);
  if (!data) return badInput(res);
  res.json(await prisma.product.update({ where: { id: getId(req) }, data }));
};

exports.deleteProduct = async (req, res) => {
  await prisma.product.delete({ where: { id: getId(req) } });
  res.status(204).end();
};
