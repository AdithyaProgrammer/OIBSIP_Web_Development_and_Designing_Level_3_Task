require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const InventoryItem = require('../models/InventoryItem');
const connectDB = require('../config/database');

const seedData = async () => {
  try {
    await connectDB();
    
    // Clear existing data
    await User.deleteMany({});
    await InventoryItem.deleteMany({});
    
    // Create admin user
    const admin = new User({
      name: 'Admin User',
      email: 'admin@pizzadelivery.com',
      password: 'admin123',
      role: 'admin',
      isVerified: true
    });
    await admin.save();
    
    // Create test user
    const testUser = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'test123',
      isVerified: true
    });
    await testUser.save();
    
    // Pizza bases
    const bases = [
      { name: 'Thin Crust', category: 'base', price: 100, stock: 50, threshold: 10 },
      { name: 'Thick Crust', category: 'base', price: 120, stock: 50, threshold: 10 },
      { name: 'Stuffed Crust', category: 'base', price: 150, stock: 30, threshold: 5 },
      { name: 'Gluten Free', category: 'base', price: 180, stock: 20, threshold: 5 },
      { name: 'Whole Wheat', category: 'base', price: 130, stock: 40, threshold: 8 }
    ];
    
    // Sauces
    const sauces = [
      { name: 'Tomato Sauce', category: 'sauce', price: 20, stock: 100, threshold: 20 },
      { name: 'White Sauce', category: 'sauce', price: 25, stock: 80, threshold: 15 },
      { name: 'Pesto Sauce', category: 'sauce', price: 35, stock: 60, threshold: 10 },
      { name: 'BBQ Sauce', category: 'sauce', price: 30, stock: 70, threshold: 12 },
      { name: 'Spicy Marinara', category: 'sauce', price: 25, stock: 90, threshold: 18 }
    ];
    
    // Cheeses
    const cheeses = [
      { name: 'Mozzarella', category: 'cheese', price: 50, stock: 80, threshold: 15 },
      { name: 'Cheddar', category: 'cheese', price: 60, stock: 60, threshold: 12 },
      { name: 'Parmesan', category: 'cheese', price: 70, stock: 40, threshold: 8 },
      { name: 'Goat Cheese', category: 'cheese', price: 80, stock: 30, threshold: 6 }
    ];
    
    // Vegetables
    const veggies = [
      { name: 'Bell Peppers', category: 'veggie', price: 15, stock: 100, threshold: 20 },
      { name: 'Mushrooms', category: 'veggie', price: 20, stock: 80, threshold: 15 },
      { name: 'Onions', category: 'veggie', price: 10, stock: 120, threshold: 25 },
      { name: 'Tomatoes', category: 'veggie', price: 12, stock: 90, threshold: 18 },
      { name: 'Olives', category: 'veggie', price: 25, stock: 60, threshold: 12 },
      { name: 'Spinach', category: 'veggie', price: 18, stock: 70, threshold: 14 }
    ];
    
    // Meats
    const meats = [
      { name: 'Pepperoni', category: 'meat', price: 40, stock: 60, threshold: 12 },
      { name: 'Italian Sausage', category: 'meat', price: 45, stock: 50, threshold: 10 },
      { name: 'Chicken', category: 'meat', price: 50, stock: 70, threshold: 14 },
      { name: 'Ham', category: 'meat', price: 35, stock: 40, threshold: 8 },
      { name: 'Bacon', category: 'meat', price: 55, stock: 45, threshold: 9 }
    ];
    
    // Insert all inventory items
    const allItems = [...bases, ...sauces, ...cheeses, ...veggies, ...meats];
    await InventoryItem.insertMany(allItems);
    
    console.log('Database seeded successfully!');
    console.log('Admin credentials: admin@pizzadelivery.com / admin123');
    console.log('Test user credentials: test@example.com / test123');
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();