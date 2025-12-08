const InventoryItem = require('../models/InventoryItem');

const getInventory = async (req, res) => {
  try {
    const items = await InventoryItem.find({ isActive: true });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getInventoryByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const items = await InventoryItem.find({ category, isActive: true, stock: { $gt: 0 } });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const createInventoryItem = async (req, res) => {
  try {
    const item = new InventoryItem(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Updating inventory item:', id, req.body);
    
    // Validate numeric fields
    const updates = {};
    if (req.body.stock !== undefined) {
      const stock = parseInt(req.body.stock);
      if (isNaN(stock) || stock < 0) {
        return res.status(400).json({ message: 'Stock must be a valid number >= 0' });
      }
      updates.stock = stock;
    }
    
    if (req.body.threshold !== undefined) {
      const threshold = parseInt(req.body.threshold);
      if (isNaN(threshold) || threshold < 0) {
        return res.status(400).json({ message: 'Threshold must be a valid number >= 0' });
      }
      updates.threshold = threshold;
    }
    
    // Allow other fields
    if (req.body.name) updates.name = req.body.name;
    if (req.body.price !== undefined) updates.price = req.body.price;
    if (req.body.category) updates.category = req.body.category;
    
    const item = await InventoryItem.findByIdAndUpdate(id, updates, { new: true });
    if (!item) {
      console.log('Item not found:', id);
      return res.status(404).json({ message: 'Item not found' });
    }
    
    console.log('Item updated successfully:', item);
    res.json(item);
  } catch (error) {
    console.error('Inventory update error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteInventoryItem = async (req, res) => {
  try {
    const { id } = req.params;
    await InventoryItem.findByIdAndUpdate(id, { isActive: false });
    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const checkStock = async (pizzaConfig) => {
  const { base, sauce, cheese, veggies = [], meats = [] } = pizzaConfig;
  const itemIds = [base, sauce, cheese, ...veggies, ...meats];
  
  const items = await InventoryItem.find({ _id: { $in: itemIds } });
  
  for (const item of items) {
    if (item.stock <= 0) {
      throw new Error(`${item.name} is out of stock`);
    }
  }
  
  return true;
};

const decrementStock = async (pizzaConfig, quantity = 1) => {
  const { base, sauce, cheese, veggies = [], meats = [] } = pizzaConfig;
  const itemIds = [base, sauce, cheese, ...veggies, ...meats];
  
  for (const itemId of itemIds) {
    await InventoryItem.findByIdAndUpdate(
      itemId,
      { $inc: { stock: -quantity } }
    );
  }
};

module.exports = {
  getInventory,
  getInventoryByCategory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  checkStock,
  decrementStock
};