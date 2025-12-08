import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { inventoryAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';

const PizzaBuilder = () => {
  const [inventory, setInventory] = useState({
    bases: [],
    sauces: [],
    cheeses: [],
    veggies: [],
    meats: []
  });
  const [selectedPizza, setSelectedPizza] = useState({
    base: null,
    sauce: null,
    cheese: null,
    veggies: [],
    meats: [],
    quantity: 1
  });
  const [totalPrice, setTotalPrice] = useState(0);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    loadInventory();
  }, []);

  useEffect(() => {
    calculatePrice();
  }, [selectedPizza]);

  const loadInventory = async () => {
    try {
      const categories = ['base', 'sauce', 'cheese', 'veggie', 'meat'];
      const promises = categories.map(category => 
        inventoryAPI.getByCategory(category)
      );
      
      const results = await Promise.all(promises);
      setInventory({
        bases: results[0].data,
        sauces: results[1].data,
        cheeses: results[2].data,
        veggies: results[3].data,
        meats: results[4].data
      });
    } catch (error) {
      toast.error('Failed to load inventory');
    }
  };

  const calculatePrice = () => {
    let price = 0;
    const { base, sauce, cheese, veggies, meats } = selectedPizza;
    
    if (base) price += base.price;
    if (sauce) price += sauce.price;
    if (cheese) price += cheese.price;
    
    veggies.forEach(veggie => price += veggie.price);
    meats.forEach(meat => price += meat.price);
    
    setTotalPrice(price);
  };

  const handleSelection = (category, item) => {
    if (category === 'veggies') {
      setSelectedPizza(prev => ({
        ...prev,
        veggies: prev.veggies.find(v => v._id === item._id)
          ? prev.veggies.filter(v => v._id !== item._id)
          : [...prev.veggies, item]
      }));
    } else if (category === 'meats') {
      setSelectedPizza(prev => ({
        ...prev,
        meats: prev.meats.find(m => m._id === item._id)
          ? prev.meats.filter(m => m._id !== item._id)
          : [...prev.meats, item]
      }));
    } else {
      setSelectedPizza(prev => ({ ...prev, [category]: item }));
    }
  };

  const addPizzaToCart = () => {
    const { base, sauce, cheese } = selectedPizza;
    
    if (!base || !sauce || !cheese) {
      toast.error('Please select base, sauce, and cheese');
      return;
    }

    const pizza = {
      ...selectedPizza,
      totalPrice,
      id: Date.now()
    };

    addToCart(pizza);
    toast.success('Pizza added to cart!');
    navigate('/cart');
  };

  const renderCategory = (title, items, category, multiSelect = false) => (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-3">{title}</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {items.map(item => {
          const isSelected = multiSelect
            ? selectedPizza[category].find(i => i._id === item._id)
            : selectedPizza[category]?._id === item._id;
            
          return (
            <button
              key={item._id}
              onClick={() => handleSelection(category, item)}
              className={`p-3 border rounded-lg text-left transition-colors ${
                isSelected
                  ? 'border-primary bg-primary text-white'
                  : 'border-gray-300 hover:border-primary'
              }`}
            >
              <div className="font-medium">{item.name}</div>
              <div className="text-sm opacity-75">₹{item.price}</div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Build Your Pizza</h2>
      
      <div className="bg-white rounded-lg shadow-md p-6">
        {renderCategory('Pizza Base', inventory.bases, 'base')}
        {renderCategory('Sauce', inventory.sauces, 'sauce')}
        {renderCategory('Cheese', inventory.cheeses, 'cheese')}
        {renderCategory('Vegetables', inventory.veggies, 'veggies', true)}
        {renderCategory('Meats', inventory.meats, 'meats', true)}
        
        <div className="flex items-center justify-between pt-6 border-t">
          <div className="flex items-center space-x-4">
            <label className="font-medium">Quantity:</label>
            <input
              type="number"
              min="1"
              max="10"
              value={selectedPizza.quantity}
              onChange={(e) => setSelectedPizza(prev => ({
                ...prev,
                quantity: parseInt(e.target.value)
              }))}
              className="w-16 px-2 py-1 border rounded"
            />
          </div>
          
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">
              ₹{totalPrice * selectedPizza.quantity}
            </div>
            <button
              onClick={addPizzaToCart}
              className="mt-2 bg-primary text-white px-6 py-2 rounded-lg hover:bg-red-700"
            >
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PizzaBuilder;