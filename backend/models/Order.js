const mongoose = require('mongoose');

const pizzaSchema = new mongoose.Schema({
  base: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
  sauce: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
  cheese: { type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
  veggies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' }],
  meats: [{ type: mongoose.Schema.Types.ObjectId, ref: 'InventoryItem' }],
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true }
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pizzas: [pizzaSchema],
  totalAmount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Order Received', 'In the Kitchen', 'Sent to Delivery', 'Delivered'], 
    default: 'Order Received' 
  },
  paymentId: { type: String, required: true },
  paymentStatus: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);