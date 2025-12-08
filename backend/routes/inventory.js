const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const { validate, schemas } = require('../middleware/validation');
const {
  getInventory,
  getInventoryByCategory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem
} = require('../controllers/inventoryController');

const router = express.Router();

router.get('/', getInventory);
router.get('/category/:category', getInventoryByCategory);
router.post('/', adminAuth, validate(schemas.inventoryItem), createInventoryItem);
router.put('/:id', adminAuth, updateInventoryItem);
router.delete('/:id', adminAuth, deleteInventoryItem);

module.exports = router;