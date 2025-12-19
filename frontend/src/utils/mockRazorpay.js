// Mock Razorpay implementation for development
class MockRazorpay {
  constructor(options) {
    this.options = options;
  }

  open() {
    // Create mock payment modal
    const modal = document.createElement('div');
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.8);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 10000;
    `;

    const content = document.createElement('div');
    content.style.cssText = `
      background: white;
      padding: 30px;
      border-radius: 10px;
      max-width: 400px;
      width: 90%;
      text-align: center;
    `;

    content.innerHTML = `
      <div style="margin-bottom: 20px;">
        <img src="https://razorpay.com/assets/razorpay-logo.svg" alt="Razorpay" style="height: 30px; margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #333;">Test Payment</h3>
        <p style="margin: 0; color: #666;">Amount: ₹${this.options.amount / 100}</p>
      </div>
      
      <div style="margin-bottom: 20px; text-align: left;">
        <input type="text" placeholder="Card Number" value="4111 1111 1111 1111" 
               style="width: 100%; padding: 10px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 5px;">
        <div style="display: flex; gap: 10px;">
          <input type="text" placeholder="MM/YY" value="12/25" 
                 style="width: 60%; padding: 10px; border: 1px solid #ddd; border-radius: 5px;">
          <input type="text" placeholder="CVV" value="123" maxlength="3"
                 style="width: 40%; padding: 10px; border: 1px solid #ddd; border-radius: 5px; text-align: center;">
        </div>
      </div>
      
      <div style="display: flex; gap: 10px;">
        <button id="mockPayBtn" style="flex: 1; padding: 12px; background: #528ff0; color: white; border: none; border-radius: 5px; cursor: pointer;">
          Pay ₹${this.options.amount / 100}
        </button>
        <button id="mockCancelBtn" style="flex: 1; padding: 12px; background: #ccc; color: #333; border: none; border-radius: 5px; cursor: pointer;">
          Cancel
        </button>
      </div>
    `;

    modal.appendChild(content);
    document.body.appendChild(modal);

    // Handle payment success
    content.querySelector('#mockPayBtn').onclick = () => {
      document.body.removeChild(modal);
      
      // Simulate successful payment response
      const response = {
        razorpay_order_id: this.options.order_id,
        razorpay_payment_id: 'pay_' + Date.now() + Math.random().toString(36).substr(2, 9),
        razorpay_signature: 'mock_signature_' + Date.now()
      };
      
      this.options.handler(response);
    };

    // Handle cancel
    content.querySelector('#mockCancelBtn').onclick = () => {
      document.body.removeChild(modal);
    };

    // Close on backdrop click
    modal.onclick = (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    };
  }
}

// Make it available globally
window.Razorpay = MockRazorpay;