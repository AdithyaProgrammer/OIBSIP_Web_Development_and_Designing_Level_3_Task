const crypto = require('crypto');

// Mock Razorpay for development - works without real API keys
const createPaymentOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    
    // Generate mock order ID
    const orderId = 'order_' + Date.now() + Math.random().toString(36).substr(2, 9);
    
    res.json({
      orderId: orderId,
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo123456'
    });
  } catch (error) {
    console.error('Payment order creation error:', error);
    res.status(500).json({ message: 'Payment order creation failed', error: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    console.log('Payment verification:', { razorpay_order_id, razorpay_payment_id });
    
    // For development - always verify successfully
    if (razorpay_order_id && razorpay_payment_id) {
      res.json({ 
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id
      });
    } else {
      res.status(400).json({ message: 'Missing payment details' });
    }
  } catch (error) {
    console.error('Payment verification error:', error);
    res.status(500).json({ message: 'Payment verification error', error: error.message });
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment
};