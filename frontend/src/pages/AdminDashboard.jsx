import React, { useState, useEffect } from 'react';
import { orderAPI, inventoryAPI } from '../utils/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'orders') {
      loadOrders();
    } else if (activeTab === 'inventory') {
      loadInventory();
    }
  }, [activeTab]);

  const loadOrders = async () => {
    try {
      const response = await orderAPI.getAllOrders();
      setOrders(response.data);
    } catch (error) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const loadInventory = async () => {
    try {
      const response = await inventoryAPI.getAll();
      setInventory(response.data);
    } catch (error) {
      toast.error('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await orderAPI.updateStatus(orderId, status);
      setOrders(prev => 
        prev.map(order => 
          order._id === orderId ? { ...order, status } : order
        )
      );
      toast.success('Order status updated');
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const updateInventoryItem = async (itemId, updates) => {
    try {
      await inventoryAPI.update(itemId, updates);
      setInventory(prev => 
        prev.map(item => 
          item._id === itemId ? { ...item, ...updates } : item
        )
      );
      toast.success('Inventory updated');
    } catch (error) {
      console.error('Inventory update error:', error.response?.data);
      if (error.response?.status === 401) {
        toast.error('Please login as admin');
      } else {
        toast.error(error.response?.data?.message || 'Failed to update inventory');
      }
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

  const getStockStatus = (item) => {
    if (item.stock <= 0) return 'text-red-600';
    if (item.stock <= item.threshold) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStockBadge = (item) => {
    if (item.stock <= 0) return 'bg-red-100 text-red-800';
    if (item.stock <= item.threshold) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('orders')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'orders'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'inventory'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Inventory
            </button>
          </nav>
        </div>
      </div>

      {activeTab === 'orders' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Orders Management</h2>
          
          {loading ? (
            <div className="text-center">Loading orders...</div>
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
                        Customer: {order.user?.name} ({order.user?.email})
                      </p>
                      <p className="text-gray-600">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-lg font-bold text-primary">
                        ₹{order.totalAmount}
                      </span>
                    </div>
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
                  
                  <div className="flex justify-between items-center">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                      className="border border-gray-300 rounded-md px-3 py-1"
                    >
                      <option value="Order Received">Order Received</option>
                      <option value="In the Kitchen">In the Kitchen</option>
                      <option value="Sent to Delivery">Sent to Delivery</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'inventory' && (
        <div>
          <h2 className="text-2xl font-bold mb-6">Inventory Management</h2>
          
          {loading ? (
            <div className="text-center">Loading inventory...</div>
          ) : (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="font-semibold text-red-800 mb-2">Out of Stock</h3>
                  <p className="text-2xl font-bold text-red-600">
                    {inventory.filter(item => item.stock <= 0).length}
                  </p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-semibold text-yellow-800 mb-2">Low Stock</h3>
                  <p className="text-2xl font-bold text-yellow-600">
                    {inventory.filter(item => item.stock > 0 && item.stock <= item.threshold).length}
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-800 mb-2">In Stock</h3>
                  <p className="text-2xl font-bold text-green-600">
                    {inventory.filter(item => item.stock > item.threshold).length}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {inventory.map(item => (
                  <div key={item._id} className="bg-white rounded-lg shadow-md p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold">{item.name}</h3>
                        <span className="text-sm bg-gray-100 px-2 py-1 rounded">
                          {item.category}
                        </span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStockBadge(item)}`}>
                        {item.stock <= 0 ? 'Out of Stock' : 
                         item.stock <= item.threshold ? 'Low Stock' : 'In Stock'}
                      </span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Price:</span>
                        <span>₹{item.price}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span>Stock:</span>
                        <span className={getStockStatus(item)}>
                          {item.stock}
                        </span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span>Threshold:</span>
                        <span>{item.threshold}</span>
                      </div>
                    </div>
                    
                    <div className="mt-4 space-y-2">
                      <input
                        type="number"
                        placeholder="Update stock"
                        className="w-full px-2 py-1 border rounded"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            const newStock = parseInt(e.target.value);
                            if (newStock >= 0) {
                              updateInventoryItem(item._id, { stock: newStock });
                              e.target.value = '';
                            }
                          }
                        }}
                      />
                      
                      <input
                        type="number"
                        placeholder="Update threshold"
                        className="w-full px-2 py-1 border rounded"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            const newThreshold = parseInt(e.target.value);
                            if (newThreshold >= 0) {
                              updateInventoryItem(item._id, { threshold: newThreshold });
                              e.target.value = '';
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;