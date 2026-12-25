const router = require("express").Router();
const c = require('../controllers/productController');
const { auth, admin } = require('../middleware/auth');

router.get("/", c.getProducts);
router.get("/:id", c.getProduct);
router.post("/", auth, admin, c.createProduct);
router.put("/:id", auth, admin, c.updateProduct);
router.delete("/:id", auth, admin, c.deleteProduct);

module.exports = router;
