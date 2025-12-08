const Order = require('../models/Order');
const InventoryItem = require('../models/InventoryItem');
const { checkStock, decrementStock } = require('./inventoryController');
const { sendOrderConfirmation, sendLowStockAlert } = require('../utils/email');

const calculatePizzaPrice = async (pizzaConfig) => {
  const { base, sauce, cheese, veggies = [], meats = [] } = pizzaConfig;
  const itemIds = [base, sauce, cheese, ...veggies, ...meats];
  
  const items = await InventoryItem.find({ _id: { $in: itemIds } });
  return items.reduce((total, item) => total + item.price, 0);
};

const createOrder = async (req, res) => {
  try {
    const { pizzas, paymentId } = req.body;
    
    // Check stock for all pizzas
    for (const pizza of pizzas) {
      await checkStock(pizza);
    }
    
    // Calculate total amount
    let totalAmount = 0;
    const processedPizzas = [];
    
    for (const pizza of pizzas) {
      const price = await calculatePizzaPrice(pizza);
      const totalPizzaPrice = price * pizza.quantity;
      totalAmount += totalPizzaPrice;
      
      processedPizzas.push({
        ...pizza,
        price: totalPizzaPrice
      });
    }
    
    // Create order
    const order = new Order({
      user: req.user._id,
      pizzas: processedPizzas,
      totalAmount,
      paymentId,
      paymentStatus: 'completed'
    });
    
    await order.save();
    
    // Decrement stock and check for low stock alerts
    const lowStockItems = [];
    for (const pizza of pizzas) {
      await decrementStock(pizza, pizza.quantity);
      
      // Check each ingredient for low stock
      const ingredientIds = [pizza.base, pizza.sauce, pizza.cheese, ...pizza.veggies, ...pizza.meats];
      for (const ingredientId of ingredientIds) {
        const item = await InventoryItem.findById(ingredientId);
        if (item && item.stock <= item.threshold && !lowStockItems.find(i => i._id.equals(item._id))) {
          lowStockItems.push(item);
        }
      }
    }
    
    // Send low stock alert if any items are below threshold
    if (lowStockItems.length > 0) {
      try {
        await sendLowStockAlert(lowStockItems);
        console.log(`Low stock alert sent for ${lowStockItems.length} items after order`);
      } catch (emailError) {
        console.log('Low stock email failed:', emailError.message);
      }
    }
    
    // Populate order details
    await order.populate([
      { path: 'user', select: 'name email' },
      { path: 'pizzas.base pizzas.sauce pizzas.cheese pizzas.veggies pizzas.meats' }
    ]);
    
    // Send confirmation email (disabled for development)
    try {
      await sendOrderConfirmation(req.user.email, order);
    } catch (emailError) {
      console.log('Email sending failed (continuing anyway):', emailError.message);
    }
    
    // Emit real-time updates
    req.io.emit('newOrder', order);
    req.io.emit('stockUpdate', { 
      message: 'Stock levels updated after order',
      lowStockCount: lowStockItems.length,
      lowStockItems: lowStockItems.map(item => ({ name: item.name, stock: item.stock, threshold: item.threshold }))
    });
    
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('pizzas.base pizzas.sauce pizzas.cheese pizzas.veggies pizzas.meats')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email')
      .populate('pizzas.base pizzas.sauce pizzas.cheese pizzas.veggies pizzas.meats')
      .sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate('user', 'name email');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    // Emit real-time update to user
    req.io.to(`user_${order.user._id}`).emit('orderStatusUpdate', {
      orderId: order._id,
      status: order.status
    });
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id)
      .populate('user', 'name email phone')
      .populate('pizzas.base pizzas.sauce pizzas.cheese pizzas.veggies pizzas.meats');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
  calculatePizzaPrice
};