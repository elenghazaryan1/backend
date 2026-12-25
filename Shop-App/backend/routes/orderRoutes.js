const router = require("express").Router();
const c = require('../controllers/orderController');
const { auth, admin } = require('../middleware/auth');

router.post("/", auth, c.createOrder);
router.get("/my", auth, c.getMyOrders);
router.get("/", auth, admin, c.getOrders);

module.exports = router;
