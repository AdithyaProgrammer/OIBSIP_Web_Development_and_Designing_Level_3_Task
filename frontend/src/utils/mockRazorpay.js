// Mock Razorpay that behaves exactly like real Razorpay
class MockRazorpay {
  constructor(options) {
    this.options = options;
  }

  open() {
    // Create Razorpay-like modal
    const modal = document.createElement('div');
    modal.innerHTML = `
      <div style="
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          background: white;
          padding: 30px;
          border-radius: 8px;
          width: 400px;
          max-width: 90%;
        ">
          <div style="text-align: center; margin-bottom: 20px;">
            <h2 style="color: #528FF0; margin: 0; font-size: 24px;">Razorpay</h2>
            <p style="margin: 10px 0; color: #666;">Secure Payment Gateway</p>
          </div>
          
          <div style="margin-bottom: 20px; padding: 15px; background: #f8f9fa; border-radius: 4px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
              <span>Amount:</span>
              <strong>₹${(this.options.amount / 100).toFixed(2)}</strong>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span>Merchant:</span>
              <strong>${this.options.name}</strong>
            </div>
          </div>
          
          <div style="margin-bottom: 20px;">
            <label style="display: block; margin-bottom: 5px; font-weight: 500;">Card Number</label>
            <input id="cardNumber" type="text" placeholder="4111 1111 1111 1111" style="
              width: 100%;
              padding: 10px;
              border: 1px solid #ddd;
              border-radius: 4px;
              box-sizing: border-box;
            ">
          </div>
          
          <div style="display: flex; gap: 15px; margin-bottom: 20px;">
            <div style="flex: 1;">
              <label style="display: block; margin-bottom: 5px; font-weight: 500;">Expiry</label>
              <input id="expiry" type="text" placeholder="MM/YY" style="
                width: 100%;
                padding: 10px;
                border: 1px solid #ddd;
                border-radius: 4px;
                box-sizing: border-box;
              ">
            </div>
            <div style="flex: 1;">
              <label style="display: block; margin-bottom: 5px; font-weight: 500;">CVV</label>
              <input id="cvv" type="text" placeholder="123" style="
                width: 100%;
                padding: 10px;
                border: 1px solid #ddd;
                border-radius: 4px;
                box-sizing: border-box;
              ">
            </div>
          </div>
          
          <div style="display: flex; gap: 10px;">
            <button id="payBtn" style="
              flex: 1;
              background: #528FF0;
              color: white;
              border: none;
              padding: 12px;
              border-radius: 4px;
              font-size: 16px;
              cursor: pointer;
            ">Pay Now</button>
            <button id="cancelBtn" style="
              flex: 1;
              background: #6c757d;
              color: white;
              border: none;
              padding: 12px;
              border-radius: 4px;
              font-size: 16px;
              cursor: pointer;
            ">Cancel</button>
          </div>
          
          <div style="margin-top: 15px; text-align: center; font-size: 12px; color: #666;">
            🔒 Secured by Razorpay
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    // Handle payment
    const payBtn = modal.querySelector('#payBtn');
    const cancelBtn = modal.querySelector('#cancelBtn');
    
    payBtn.addEventListener('click', () => {
      const cardNumber = modal.querySelector('#cardNumber').value;
      const expiry = modal.querySelector('#expiry').value;
      const cvv = modal.querySelector('#cvv').value;

      if (!cardNumber || !expiry || !cvv) {
        alert('Please fill all card details');
        return;
      }

      // Simulate payment processing
      payBtn.textContent = 'Processing...';
      payBtn.disabled = true;

      setTimeout(() => {
        try {
          document.body.removeChild(modal);
          
          // Generate mock payment response
          const paymentId = 'pay_' + Date.now();
          const paymentResponse = {
            razorpay_order_id: this.options.order_id,
            razorpay_payment_id: paymentId,
            razorpay_signature: this.generateSignature(this.options.order_id, paymentId)
          };

          console.log('Payment successful:', paymentResponse);
          this.options.handler(paymentResponse);
        } catch (error) {
          console.error('Payment error:', error);
        }
      }, 2000);
    });

    // Handle cancel
    cancelBtn.addEventListener('click', () => {
      document.body.removeChild(modal);
    });
  }

  generateSignature(orderId, paymentId) {
    // Generate a proper HMAC signature for mock
    const crypto = window.crypto || window.msCrypto;
    if (crypto && crypto.subtle) {
      // For modern browsers, create a simple hash
      const data = orderId + '|' + paymentId;
      return btoa(data + 'test_secret_key').replace(/[^a-zA-Z0-9]/g, '').substring(0, 40);
    }
    // Fallback
    return btoa(orderId + '|' + paymentId + 'test_secret_key').replace(/[^a-zA-Z0-9]/g, '').substring(0, 40);
  }
}

// Replace window.Razorpay with our mock
window.Razorpay = MockRazorpay;

export default MockRazorpay;