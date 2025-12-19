const express = require('express');
const { auth, adminAuth } = require('../middleware/auth');
const { sendLowStockAlert } = require('../utils/email');
const InventoryItem = require('../models/InventoryItem');

const router = express.Router();

// Test email functionality
router.post('/test-email', auth, adminAuth, async (req, res) => {
  try {
    // Create mock low stock items for testing
    const mockItems = [
      { name: 'Thin Crust Base', category: 'base', stock: 5, threshold: 10 },
      { name: 'Tomato Sauce', category: 'sauce', stock: 0, threshold: 8 }
    ];
    
    await sendLowStockAlert(mockItems);
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Email test failed', error: error.message });
  }
});

// Trigger low stock check manually
router.post('/check-stock', auth, adminAuth, async (req, res) => {
  try {
    const lowStockItems = await InventoryItem.find({
      $expr: { $lte: ['$stock', '$threshold'] }
    });
    
    if (lowStockItems.length > 0) {
      await sendLowStockAlert(lowStockItems);
      res.json({ 
        message: `Low stock alert sent for ${lowStockItems.length} items`,
        items: lowStockItems.map(item => ({ name: item.name, stock: item.stock, threshold: item.threshold }))
      });
    } else {
      res.json({ message: 'No low stock items found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Stock check failed', error: error.message });
  }
});

module.exports = router;