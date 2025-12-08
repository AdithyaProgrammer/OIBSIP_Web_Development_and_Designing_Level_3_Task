const cron = require('node-cron');
const InventoryItem = require('../models/InventoryItem');
const { sendLowStockAlert } = require('./email');

const checkLowStock = async () => {
  try {
    const lowStockItems = await InventoryItem.find({
      $expr: { $lte: ['$stock', '$threshold'] },
      isActive: true
    });
    
    if (lowStockItems.length > 0) {
      await sendLowStockAlert(lowStockItems);
      console.log(`Low stock alert sent for ${lowStockItems.length} items`);
    }
  } catch (error) {
    console.error('Error checking low stock:', error);
  }
};

const startCronJobs = () => {
  // Check low stock every hour
  cron.schedule('0 * * * *', checkLowStock);
  
  // Daily summary at 9 AM (optional)
  cron.schedule('0 9 * * *', async () => {
    console.log('Daily summary job triggered');
    // Add daily summary logic here if needed
  });
  
  console.log('Cron jobs started');
};

module.exports = { startCronJobs, checkLowStock };