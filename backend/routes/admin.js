const express = require('express');
const { adminAuth } = require('../middleware/auth');
const InventoryItem = require('../models/InventoryItem');
const { sendLowStockAlert } = require('../utils/email');

const router = express.Router();

// Test email configuration
router.post('/test-email', adminAuth, async (req, res) => {
  try {
    const { sendEmail } = require('../utils/email');
    await sendEmail(
      process.env.ADMIN_EMAIL,
      'Test Email from Pizza App',
      '<h2>Email Test Successful!</h2><p>Your email configuration is working correctly.</p>'
    );
    res.json({ message: 'Test email sent successfully!' });
  } catch (error) {
    console.error('Email test failed:', error);
    res.status(500).json({ message: 'Email test failed', error: error.message });
  }
});

// Test low stock alert
router.post('/test-low-stock-alert', adminAuth, async (req, res) => {
  try {
    const lowStockItems = await InventoryItem.find({
      $expr: { $lte: ['$stock', '$threshold'] },
      isActive: true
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
    res.status(500).json({ message: 'Failed to send alert', error: error.message });
  }
});

module.exports = router;