# E-Commerce Analytics API

A comprehensive real-time analytics API built with Express.js and MongoDB for tracking e-commerce customer behavior and generating business insights.

## Overview

This application provides real-time analytics for e-commerce tracking, focusing on cart interactions and purchase behaviors using modern Express.js architecture with MongoDB for optimal performance and scalability.

## Key Features

### Event Tracking:
* **Add to Cart Events:** Track when products are added to shopping carts
* **Cart Removal Events:** Track when products are removed from carts (cart abandonment)
* **Purchase Events:** Track completed purchase transactions

### Analytics Endpoints:
* **Total Cart Adds:** Aggregate count of items added to carts
* **Total Cart Removals:** Aggregate count of items removed from carts
* **Total Purchases:** Count of completed transactions
* **Total Revenue:** Sum of all purchase amounts
* **Top Cart Products:** Most frequently added products
* **Top Removed Products:** Most frequently removed products
* **Top Purchased Products:** Best-selling products
* **Average Cart Value:** Average monetary value of cart additions
* **Average Order Value:** Average amount per completed order
* **Cart to Purchase Conversion:** Effectiveness of cart additions in driving sales

## Technologies

* **Express.js:** Web application framework
* **MongoDB:** Database for event storage and analytics
* **Mongoose:** MongoDB object modeling
* **Node.js:** Runtime environment

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
4. Configure your MongoDB connection in `.env`
5. Start the development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Analytics Queries
- `GET /api/analytics/total-cart-adds` - Total cart additions
- `GET /api/analytics/total-cart-removals` - Total cart removals
- `GET /api/analytics/total-purchases` - Total purchases
- `GET /api/analytics/total-revenue` - Total revenue
- `GET /api/analytics/top-cart-products` - Top added products
- `GET /api/analytics/top-removed-products` - Top removed products
- `GET /api/analytics/top-purchased-products` - Top purchased products
- `GET /api/analytics/average-cart-value` - Average cart value
- `GET /api/analytics/average-order-value` - Average order value
- `GET /api/analytics/cart-to-purchase-conversion` - Conversion rate

### Event Tracking
- `POST /api/analytics/track/add-to-cart` - Track cart additions
- `POST /api/analytics/track/remove-from-cart` - Track cart removals
- `POST /api/analytics/track/purchase` - Track purchases

### Health Check
- `GET /health` - Application health status

## Development

- Start development server: `npm run dev`
- Run tests: `npm test`
- Start production server: `npm start`

## Data Models

The application uses simplified MongoDB schemas:
- **CartAddEvent:** userId, productId, productName, price, quantity, timestamp
- **CartRemoveEvent:** userId, productId, productName, price, quantity, timestamp
- **PurchaseEvent:** userId, orderId, items[], totalAmount, timestamp
- **AnalyticsSummary:** Cached aggregations for performance

## Environment Variables

See `.env.example` for required configuration variables including MongoDB connection settings and server configuration.
