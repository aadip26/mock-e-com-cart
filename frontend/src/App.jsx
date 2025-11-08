import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = "http://localhost:4000/api";

export default function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [checkoutMeta, setCheckoutMeta] = useState({ name: '', email: '' });
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, []);

  async function fetchProducts() {
    try {
      const res = await axios.get(`${API}/products`);
      console.log("Fetched products:", res.data);
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  }

  async function fetchCart() {
    try {
      const res = await axios.get(`${API}/cart`);
      console.log("Fetched cart:", res.data);
      setCart(res.data.cart || { items: [], total: 0 });
    } catch (err) {
      console.error("Error fetching cart:", err);
    }
  }

  async function addToCart(productId) {
    try {
      await axios.post(`${API}/cart`, { productId, qty: 1 });
      fetchCart();
    } catch (err) {
      console.error("Error adding to cart:", err);
    }
  }

  async function removeItem(id) {
    try {
      await axios.delete(`${API}/cart/${id}`);
      fetchCart();
    } catch (err) {
      console.error("Error removing item:", err);
    }
  }

  async function doCheckout() {
    try {
      const res = await axios.post(`${API}/checkout`, {
        cartItems: cart.items.map(i => ({ productId: i.productId, qty: i.qty })),
        name: checkoutMeta.name,
        email: checkoutMeta.email
      });
      setReceipt(res.data);
      fetchCart();
    } catch (err) {
      console.error("Error during checkout:", err);
    }
  }

  return (
    <div className="container">
      <h1>Vibe Commerce — Mock Cart</h1>
      <div className="grid">
        <div className="products">
          <h2>Products</h2>
          <div className="prod-grid">
            {products.map(p => (
              <div className="card" key={p.id}>
                <div className="title">{p.name}</div>
                <div className="price">₹{p.price}</div>
                <button onClick={() => addToCart(p.id)}>Add to Cart</button>
              </div>
            ))}
          </div>
        </div>

        <div className="cart">
          <h2>Cart</h2>
          {(!cart.items || cart.items.length === 0) && <div>Cart is empty</div>}
          {cart.items && cart.items.map(it => (
            <div className="cart-item" key={it.id}>
              <div>{it.name} x {it.qty}</div>
              <div>₹{it.price * it.qty}</div>
              <button onClick={() => removeItem(it.id)}>Remove</button>
            </div>
          ))}
          <div className="total">Total: ₹{cart.total}</div>

          <h3>Checkout</h3>
          <input
            placeholder="Name"
            value={checkoutMeta.name}
            onChange={e => setCheckoutMeta({ ...checkoutMeta, name: e.target.value })}
          />
          <input
            placeholder="Email"
            value={checkoutMeta.email}
            onChange={e => setCheckoutMeta({ ...checkoutMeta, email: e.target.value })}
          />
          <button onClick={doCheckout}>Submit Checkout</button>

          {receipt && (
            <div className="receipt">
              <h4>Receipt</h4>
              <div>Receipt ID: {receipt.receiptId || receipt.id}</div>
              <div>Total: ₹{receipt.total}</div>
              <div>At: {receipt.timestamp}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
