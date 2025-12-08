import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { paymentAPI, orderAPI } from '../utils/api';
import toast from 'react-hot-toast';
import '../utils/mockRazorpay';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart();

  const handlePayment = async () => {
    if (cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      // Create Razorpay order
      const paymentResponse = await paymentAPI.createOrder({
        amount: getTotalPrice()
      });

      const options = {
        key: paymentResponse.data.key,
        amount: paymentResponse.data.amount,
        currency: paymentResponse.data.currency,
        name: 'Pizza Delivery',
        description: 'Pizza Order Payment',
        order_id: paymentResponse.data.orderId,
        handler: async (response) => {
          try {
            // Verify payment
            await paymentAPI.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            // Create order
            const pizzas = cartItems.map(item => ({
              base: item.base._id,
              sauce: item.sauce._id,
              cheese: item.cheese._id,
              veggies: item.veggies.map(v => v._id),
              meats: item.meats.map(m => m._id),
              quantity: item.quantity
            }));

            await orderAPI.create({
              pizzas,
              paymentId: response.razorpay_payment_id
            });

            clearCart();
            toast.success('Order placed successfully!');
          } catch (error) {
            toast.error('Order creation failed');
          }
        },
        prefill: {
          name: 'Customer Name',
          email: 'customer@example.com'
        },
        theme: {
          color: '#dc2626'
        }
      };

      console.log('Creating Razorpay with options:', options);
      const rzp = new window.Razorpay(options);
      console.log('Opening Razorpay modal');
      rzp.open();
    } catch (error) {
      toast.error('Payment initialization failed');
    }
  };



  if (cartItems.length === 0) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <p className="text-gray-600">Add some delicious pizzas to get started!</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Shopping Cart</h2>
      
      <div className="space-y-4 mb-6">
        {cartItems.map(item => (
          <div key={item.id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold mb-2">Custom Pizza</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <div>Base: {item.base?.name}</div>
                  <div>Sauce: {item.sauce?.name}</div>
                  <div>Cheese: {item.cheese?.name}</div>
                  {item.veggies?.length > 0 && (
                    <div>Veggies: {item.veggies.map(v => v.name).join(', ')}</div>
                  )}
                  {item.meats?.length > 0 && (
                    <div>Meats: {item.meats.map(m => m.name).join(', ')}</div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"
                  >
                    +
                  </button>
                </div>
                
                <div className="text-right">
                  <div className="font-semibold">₹{item.totalPrice * item.quantity}</div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-600 text-sm hover:text-red-800"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-xl font-semibold">Total:</span>
          <span className="text-2xl font-bold text-primary">₹{getTotalPrice()}</span>
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={clearCart}
            className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600"
          >
            Clear Cart
          </button>
          <button
            onClick={handlePayment}
            className="flex-1 bg-primary text-white py-2 px-4 rounded-lg hover:bg-red-700"
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;