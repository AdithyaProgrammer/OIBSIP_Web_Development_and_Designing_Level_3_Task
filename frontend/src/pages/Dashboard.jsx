import React, { useState, useEffect } from 'react';
import { orderAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import socketService from '../utils/socket';
import toast from 'react-hot-toast';
import PizzaBuilder from '../components/PizzaBuilder';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('builder');
  const { user } = useAuth();

  useEffect(() => {
    loadOrders();
    
    // Connect to socket for real-time updates
    socketService.connect(user.id);
    
    socketService.on('orderStatusUpdate', (data) => {
      setOrders(prev => 
        prev.map(order => 
          order._id === data.orderId 
            ? { ...order, status: data.status }
            : order
        )
      );
      toast.success(`Order status updated: ${data.status}`);
    });

    return () => {
      socketService.disconnect();
    };
  }, [user.id]);

  const loadOrders = async () => {
    try {
      const response = await orderAPI.getUserOrders();
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Order Received': 'bg-blue-100 text-blue-800',
      'In the Kitchen': 'bg-yellow-100 text-yellow-800',
      'Sent to Delivery': 'bg-purple-100 text-purple-800',
      'Delivered': 'bg-green-100 text-green-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div>
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('builder')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'builder'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Build Pizza
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'orders'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Orders
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 'builder' && <PizzaBuilder />}

      {activeTab === 'orders' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">My Orders</h2>
          
          {loading ? (
            <div className="text-center">Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="text-center text-gray-500">
              No orders yet. Build your first pizza!
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order._id} className="bg-white rounded-lg shadow-md p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">
                        Order #{order._id.slice(-6)}
                      </h3>
                      <p className="text-gray-600">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <h4 className="font-medium mb-2">Pizzas:</h4>
                    {order.pizzas.map((pizza, index) => (
                      <div key={index} className="text-sm text-gray-600 mb-1">
                        {pizza.base?.name} • {pizza.sauce?.name} • {pizza.cheese?.name}
                        {pizza.veggies?.length > 0 && ` • ${pizza.veggies.map(v => v.name).join(', ')}`}
                        {pizza.meats?.length > 0 && ` • ${pizza.meats.map(m => m.name).join(', ')}`}
                        <span className="ml-2">Qty: {pizza.quantity}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="text-right">
                    <span className="text-lg font-bold text-primary">
                      ₹{order.totalAmount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;