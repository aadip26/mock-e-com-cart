import express from "express";
import cors from "cors";
import db from "./db.js";  // Note the .js extension for ES Modules

const app = express();
app.use(cors());
app.use(express.json());

// 🛒 Mock Products
const PRODUCTS = [
  { id: 1, name: "Vintage T-Shirt", price: 399 },
  { id: 2, name: "Sneakers", price: 2499 },
  { id: 3, name: "Denim Jacket", price: 1799 },
  { id: 4, name: "Baseball Cap", price: 499 },
  { id: 5, name: "Sunglasses", price: 999 },
];

// 🧱 Initialize DB tables
db.init(PRODUCTS);

// 🛍️ GET /api/products → Return product list
app.get("/api/products", (req, res) => {
  res.json(PRODUCTS);
});

// 🧮 GET /api/cart → Return cart + total
app.get("/api/cart", async (req, res) => {
  try {
    const cartData = await db.getCart();
    const cartArray = Array.isArray(cartData) ? cartData : [];
    const total = cartArray.reduce(
      (sum, item) => sum + (item.price || 0) * (item.qty || 1),
      0
    );
    res.json({ cart: cartArray, total });
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
});

// ➕ POST /api/cart { productId, qty }
app.post("/api/cart", (req, res) => {
  const { productId, qty } = req.body;
  if (!productId || !qty)
    return res.status(400).json({ error: "productId and qty required" });

  try {
    const item = db.addToCart(productId, qty);
    res.json(item);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ❌ DELETE /api/cart/:id → Remove item
app.delete("/api/cart/:id", (req, res) => {
  const id = Number(req.params.id);
  db.removeFromCart(id);
  res.json({ success: true });
});

// 💳 POST /api/checkout → Generate receipt
app.post("/api/checkout", async (req, res) => {
  const { cartItems, name, email } = req.body;

  if (!cartItems || !Array.isArray(cartItems)) {
    return res.status(400).json({ error: "cartItems required" });
  }

  try {
    const receipt = await db.checkout(cartItems, { name, email });
    res.json(receipt);
  } catch (e) {
    console.error("Checkout error:", e.message);
    res.status(400).json({ error: e.message });
  }
});

// 🚀 Start Server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
