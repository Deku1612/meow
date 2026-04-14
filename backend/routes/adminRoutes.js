const express = require('express');
const router = express.Router();
const { getDashboard, getAllUsers, deleteUser } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);
router.get('/dashboard', getDashboard);
router.get('/users', getAllUsers);
router.delete('/users/:id', deleteUser);
router.get('/reports/orders', require('../controllers/adminController').getOrdersReport);
router.get('/reports/products', require('../controllers/adminController').getProductsReport);
router.get('/reports/users', require('../controllers/adminController').getUsersReport);

module.exports = router;
