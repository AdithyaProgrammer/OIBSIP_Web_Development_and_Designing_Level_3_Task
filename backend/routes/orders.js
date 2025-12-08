const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById
} = require('../controllers/orderController');

const router = express.Router();

router.post('/', auth, createOrder);
router.get('/user', auth, getUserOrders);
router.get('/admin', adminAuth, getAllOrders);
router.get('/:id', auth, getOrderById);
router.put('/:id/status', adminAuth, updateOrderStatus);

module.exports = router;