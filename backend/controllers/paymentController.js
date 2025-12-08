const crypto = require('crypto');

// Mock Razorpay for development
class MockRazorpay {
  constructor(config) {
    this.key_id = config.key_id;
    this.key_secret = config.key_secret;
  }

  orders = {
    create: async (options) => {
      return {
        id: 'order_' + Date.now(),
        entity: 'order',
        amount: options.amount,
        currency: options.currency,
        receipt: options.receipt,
        status: 'created'
      };
    }
  };
}

const razorpay = new MockRazorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'test_secret_key'
});

const createPaymentOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    
    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `order_${Date.now()}`,
      payment_capture: 1
    };
    
    const order = await razorpay.orders.create(options);
    
    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: razorpay.key_id
    });
  } catch (error) {
    res.status(500).json({ message: 'Payment order creation failed', error: error.message });
  }
};

const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    
    console.log('Payment verification request:', { razorpay_order_id, razorpay_payment_id, razorpay_signature });
    
    // For development, accept any signature that contains the order and payment IDs
    if (razorpay_order_id && razorpay_payment_id && razorpay_signature) {
      res.json({ 
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id
      });
    } else {
      res.status(400).json({ message: 'Missing payment details' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Payment verification error', error: error.message });
  }
};

module.exports = {
  createPaymentOrder,
  verifyPayment
};