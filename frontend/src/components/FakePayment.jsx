import React, { useState } from 'react';

const FakePayment = ({ isOpen, onClose, amount, onSuccess }) => {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    if (!cardNumber || !expiry || !cvv) {
      alert('Please fill all card details');
      return;
    }

    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      const fakePaymentId = 'fake_pay_' + Date.now();
      onSuccess(fakePaymentId);
      setProcessing(false);
      onClose();
      
      // Reset form
      setCardNumber('');
      setExpiry('');
      setCvv('');
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Fake Payment Gateway</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        
        <div className="mb-4">
          <p className="text-lg font-semibold">Amount: ₹{amount}</p>
          <p className="text-sm text-gray-600">This is a demo payment - no real money involved</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Card Number</label>
            <input
              type="text"
              placeholder="1234 5678 9012 3456"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              maxLength="19"
            />
          </div>
          
          <div className="flex space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">Expiry</label>
              <input
                type="text"
                placeholder="MM/YY"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                maxLength="5"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium mb-1">CVV</label>
              <input
                type="text"
                placeholder="123"
                value={cvv}
                onChange={(e) => setCvv(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                maxLength="3"
              />
            </div>
          </div>
        </div>
        
        <div className="mt-6 space-y-2">
          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            {processing ? 'Processing Payment...' : `Pay ₹${amount}`}
          </button>
          
          <button
            onClick={onClose}
            className="w-full bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600"
          >
            Cancel
          </button>
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-md">
          <p className="text-xs text-blue-700">
            💡 <strong>Demo Tips:</strong><br/>
            • Use any card number (e.g., 1234 5678 9012 3456)<br/>
            • Any expiry date (e.g., 12/25)<br/>
            • Any CVV (e.g., 123)
          </p>
        </div>
      </div>
    </div>
  );
};

export default FakePayment;