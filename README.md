# E-Commerce Analytics Platform

A full-stack real-time analytics platform for e-commerce businesses, featuring a modern React dashboard and a powerful Express.js API with MongoDB.

## 🏗️ Project Structure

```
ecommerce-analytics/
├── backend/          # Express.js API Server
│   ├── src/          # Source code
│   ├── config/       # Database configuration
│   ├── scripts/      # Database seeding scripts
│   ├── server.js     # Application entry point
│   └── package.json  # Backend dependencies
├── frontend/         # React Dashboard
│   ├── src/          # React components and services
│   ├── public/       # Static files
│   └── package.json  # Frontend dependencies
└── README.md        # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env file with your MongoDB connection string
   ```

4. **Seed database with sample data:**
   ```bash
   npm run seed
   ```

5. **Start the API server:**
   ```bash
   npm run dev
   ```
   
   Server will be running at `http://localhost:3000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the React development server:**
   ```bash
   npm start
   ```
   
   Dashboard will be available at `http://localhost:3001`

## 📊 Features

### Backend API
- **Real-time Event Tracking**: Cart additions, removals, and purchases
- **Advanced Analytics**: Revenue, conversion rates, product insights
- **MongoDB Aggregation**: High-performance real-time calculations  
- **RESTful Design**: Clean, documented API endpoints
- **Production Ready**: Security, validation, rate limiting

### Frontend Dashboard
- **Real-time Notifications**: Live updates as events are processed
- **Interactive Charts**: Revenue trends, conversion analysis, product popularity
- **Event Tracker**: Send test events directly from the dashboard
- **Cart Abandonment Alerts**: Special notifications for cart removals
- **Auto-refresh**: Live dashboard updates every 30 seconds

### Key Analytics Metrics
- Total Revenue & Average Order Value
- Cart-to-Purchase Conversion Rates
- Product Performance Rankings
- User Engagement Metrics
- Cart Abandonment Analysis

## 🎯 Demo & Testing

### Pre-populated Data
The backend includes a seeder script that creates:
- **800+ Cart Events** across 50 simulated users
- **220+ Purchase Orders** with realistic product data
- **180+ Cart Removals** for abandonment analysis
- **90 days** of historical data for trending

### API Testing
- Use the included Postman collection in `backend/postman-examples.md`
- Built-in dashboard event tracker for live testing
- Health check endpoint: `GET /health`

## 🛠️ Technology Stack

### Backend
- **Express.js** - Web application framework
- **MongoDB** - Document database with Mongoose ODM
- **Node.js** - JavaScript runtime
- **Real-time Processing** - Direct MongoDB aggregation pipelines

### Frontend  
- **React** - UI library with hooks
- **Chart.js** - Interactive data visualizations
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client for API communication
- **Heroicons** - Beautiful SVG icons

## 📈 Architecture Highlights

### Real-time Analytics Engine
- MongoDB aggregation pipelines for instant calculations
- Strategic indexing for sub-500ms query responses
- Date-range filtering for time-based analysis
- Scalable architecture supporting high event volumes

### Modern Frontend Design
- Responsive design for desktop and mobile
- Real-time notification system with visual alerts
- Interactive charts with Chart.js integration
- Component-based architecture with React hooks

### Production Considerations
- Environment-based configuration
- Comprehensive error handling
- Input validation and sanitization  
- CORS and security middleware
- Graceful shutdown handling

## 🔧 Development

### Backend Development
```bash
cd backend
npm run dev      # Start with hot reload
npm run seed     # Populate test data
npm test         # Run tests
```

### Frontend Development
```bash
cd frontend  
npm start        # Start development server
npm run build    # Build for production
npm test         # Run tests
```

## 📚 Documentation

- **Backend API**: See `backend/README.md` for detailed API documentation
- **Frontend Guide**: Check `frontend/src/components/` for component documentation
- **Postman Collection**: Use `backend/postman-examples.md` for API testing
- **Database Schema**: Review `backend/src/models/Analytics.js`

## 🎮 Usage Examples

### Track Events via API
```javascript
// Add to cart
POST /api/analytics/track/add-to-cart
{
  "userId": "user_001",
  "productId": "prod_laptop_001", 
  "productName": "MacBook Pro 16-inch",
  "price": 2399.00,
  "quantity": 1
}

// Get analytics
GET /api/analytics/dashboard
// Returns comprehensive analytics summary
```

### Dashboard Features
- **Event Tracker Tab**: Send events and see live notifications
- **Analytics Dashboard**: View charts, metrics, and tables
- **Real-time Sidebar**: Live event feed with cart abandonment alerts
- **Auto-refresh**: Dashboard updates automatically every 30 seconds

## 🏆 Business Value

This platform provides immediate business insights including:
- **Revenue Tracking**: Real-time sales performance
- **Customer Behavior**: Shopping patterns and preferences  
- **Conversion Optimization**: Identify and reduce cart abandonment
- **Product Performance**: Data-driven inventory and marketing decisions
- **Growth Metrics**: Track business KPIs and trends

Perfect for e-commerce businesses, marketing teams, and data-driven decision making!

## 📄 License

MIT License - see LICENSE file for details.
