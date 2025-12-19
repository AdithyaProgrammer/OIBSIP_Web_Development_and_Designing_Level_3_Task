# Pizza Delivery Web Application

A full-stack pizza delivery application built with React, Node.js, Express, MongoDB, and Socket.io with real-time order tracking and Razorpay payment integration.

## Features

### User Features
- User registration (auto-verified for development)
- Secure login with JWT tokens and refresh tokens
- Password reset functionality
- Interactive pizza builder with live price calculation
- Shopping cart management with auto-redirect to cart
- Mock Razorpay payment integration (test mode)
- Real-time order status updates
- Order history tracking

### Admin Features
- Admin dashboard for order management
- Inventory management (CRUD operations)
- Real-time order status updates
- Automatic low stock email alerts when stock ≤ threshold
- Order status management with real-time updates to users
- Hourly cron job for inventory monitoring

### Technical Features
- JWT authentication with refresh tokens
- Real-time updates using Socket.io
- Email notifications for low stock alerts
- Background jobs for inventory monitoring (hourly cron)
- Responsive design with Tailwind CSS
- Input validation and error handling
- Rate limiting for authentication endpoints
- Automatic stock deduction after orders

## Tech Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose
- Socket.io for real-time communication
- JWT for authentication
- bcryptjs for password hashing
- Razorpay for payments
- nodemailer for emails
- node-cron for background jobs
- Joi for validation

### Frontend
- React 18 with Vite
- React Router for navigation
- Tailwind CSS for styling
- Axios for API calls
- Socket.io-client for real-time updates
- React Hot Toast for notifications

## Project Structure

```
pizza-delivery-app/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── inventoryController.js
│   │   ├── orderController.js
│   │   └── paymentController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Token.js
│   │   ├── InventoryItem.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── inventory.js
│   │   ├── orders.js
│   │   └── payments.js
│   ├── scripts/
│   │   └── seed.js
│   ├── utils/
│   │   ├── email.js
│   │   ├── jwt.js
│   │   └── cronJobs.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.jsx
│   │   │   └── PizzaBuilder.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── CartContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Cart.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── utils/
│   │   │   ├── api.js
│   │   │   └── socket.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── index.html
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account
- Razorpay test account
- Email service (Gmail with app password or SendGrid)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   copy .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pizza-delivery
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-here
   JWT_EXPIRE=15m
   JWT_REFRESH_EXPIRE=7d
   
   # Email Configuration (Use Gmail App Password)
   EMAIL_SERVICE=gmail
   EMAIL_USER=vyshu20062005@gmail.com
   EMAIL_PASS=your_16_character_app_password_here
   
   # Razorpay Test Keys
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   
   ADMIN_EMAIL=vyshu20062005@gmail.com
   FRONTEND_URL=http://localhost:5173
   ```

5. Seed the database:
   ```bash
   npm run seed
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   copy .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Database Seeding

The seed script creates:
- Admin user: `admin@pizzadelivery.com` / `admin123`
- Test user: `test@example.com` / `test123`
- 5 pizza bases, 5 sauces, 4 cheeses, 6 vegetables, 5 meats
- Initial stock levels and thresholds

Run the seed script:
```bash
cd backend
npm run seed
```

## Razorpay Integration

### Setting up Razorpay Test Account

1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Navigate to Settings > API Keys
3. Generate test API keys
4. Add the keys to your backend `.env` file:
   ```env
   RAZORPAY_KEY_ID=rzp_test_your_key_id
   RAZORPAY_KEY_SECRET=your_key_secret
   ```

### Testing Payments (Mock Implementation)

The application uses a mock Razorpay implementation for development:
- Realistic payment popup interface
- Pre-filled test card details: `4111 1111 1111 1111`
- Expiry: `12/25`, CVV: `123`
- Always succeeds for testing purposes
- No real money transactions

## Email Configuration

### Gmail Setup (Required for Low Stock Alerts)
1. Enable 2-factor authentication on your Gmail account
2. Go to Google Account Settings → Security → App passwords
3. Generate app password for "Mail"
4. Use the 16-character app password in `EMAIL_PASS` environment variable
5. **Note**: Regular Gmail password won't work for third-party apps

### SendGrid Setup (Alternative)
1. Sign up for SendGrid
2. Create an API key
3. Replace email configuration in `.env`:
   ```env
   SENDGRID_API_KEY=your-sendgrid-api-key
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/refresh-token` - Refresh access token

### Inventory
- `GET /api/inventory` - Get all inventory items
- `GET /api/inventory/category/:category` - Get items by category
- `POST /api/inventory` - Create inventory item (Admin)
- `PUT /api/inventory/:id` - Update inventory item (Admin)
- `DELETE /api/inventory/:id` - Delete inventory item (Admin)

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/user` - Get user orders
- `GET /api/orders/admin` - Get all orders (Admin)
- `GET /api/orders/:id` - Get order by ID
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment signature

## Real-time Features

The application uses Socket.io for real-time updates:
- Order status changes are pushed to users immediately
- Admin receives real-time notifications for new orders
- Users see live order status updates without page refresh

## Background Jobs

The application runs scheduled jobs:
- **Hourly**: Check inventory levels and send low stock alerts
- **After each order**: Immediate stock check and alert if needed
- **Email alerts**: Sent to admin when stock ≤ threshold value

## Security Features

- Password hashing with bcryptjs
- JWT tokens with refresh token rotation
- Rate limiting on authentication endpoints
- Input validation with Joi
- CORS configuration
- Environment variable protection

## Deployment

### Backend Deployment (Heroku)
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Deploy using Git or GitHub integration

### Frontend Deployment (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push

### Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster
2. Whitelist your deployment IPs
3. Use the connection string in your environment variables

## Testing

### Manual Testing Checklist

#### User Flow
- [ ] User registration with email verification
- [ ] User login and logout
- [ ] Password reset functionality
- [ ] Pizza builder with price calculation
- [ ] Add pizzas to cart
- [ ] Checkout with Razorpay payment
- [ ] View order history
- [ ] Real-time order status updates

#### Admin Flow
- [ ] Admin login
- [ ] View all orders
- [ ] Update order status
- [ ] View inventory
- [ ] Update inventory stock and thresholds
- [ ] Receive low stock email alerts

#### Payment Testing
- Use Razorpay test cards for payment testing
- Verify order creation after successful payment
- Test payment failure scenarios

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check your MongoDB URI
   - Ensure IP whitelist includes your deployment IP

2. **Email Not Sending**
   - Use Gmail App Password (not regular password)
   - Check spam folder for low stock alerts
   - Verify EMAIL_USER and ADMIN_EMAIL are correct
   - Ensure 2FA is enabled on Gmail account

3. **Payment Issues**
   - Mock Razorpay popup should appear automatically
   - Use pre-filled test card details
   - Payment always succeeds in test mode
   - Check browser console for JavaScript errors

4. **Real-time Updates Not Working**
   - Check Socket.io connection in browser dev tools
   - Verify CORS settings
   - Ensure frontend and backend URLs are correct

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes. Feel free to use and modify as needed.

## Support

For issues and questions, please create an issue in the repository or contact the development team.