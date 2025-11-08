# Mock E-Com Cart - Backend
## Quick start
1. cd backend
2. npm install
3. npm start
Backend runs on port 4000 by default.
APIs:
- GET /api/products
- GET /api/cart
- POST /api/cart { productId, qty }
- DELETE /api/cart/:id
- POST /api/checkout { cartItems, name, email }
