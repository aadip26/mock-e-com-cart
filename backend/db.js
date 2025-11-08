import fs from "fs";
import path from "path";
import sqlite3 from "sqlite3";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, "ecom.db");
const db = new sqlite3.Database(DB_FILE);

function init(products) {
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name TEXT, price INTEGER)`);
    db.run(`CREATE TABLE IF NOT EXISTS cart(id INTEGER PRIMARY KEY AUTOINCREMENT, productId INTEGER, qty INTEGER)`);
    db.run(`CREATE TABLE IF NOT EXISTS receipts(id INTEGER PRIMARY KEY AUTOINCREMENT, total INTEGER, timestamp TEXT, meta TEXT)`);

    // Seed products if empty
    db.get("SELECT COUNT(*) as c FROM products", (err, row) => {
      if (row && row.c === 0) {
        const stmt = db.prepare("INSERT INTO products(id, name, price) VALUES (?, ?, ?)");
        products.forEach((p) => stmt.run(p.id, p.name, p.price));
        stmt.finalize();
      }
    });
  });
}

function getProducts() {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM products", (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function getCart() {
  return new Promise((resolve, reject) => {
    const q = `SELECT c.id, c.productId, c.qty, p.name, p.price FROM cart c JOIN products p ON p.id = c.productId`;
    db.all(q, (err, rows) => {
      if (err) reject(err);
      else resolve(rows.map(r => ({
        id: r.id,
        productId: r.productId,
        qty: r.qty,
        name: r.name,
        price: r.price
      })));
    });
  });
}

function addToCart(productId, qty) {
  return new Promise((resolve, reject) => {
    const q = "INSERT INTO cart(productId, qty) VALUES(?, ?)";
    db.run(q, [productId, qty], function (err) {
      if (err) reject(err);
      else {
        db.get(
          "SELECT c.id, c.productId, c.qty, p.name, p.price FROM cart c JOIN products p ON p.id = c.productId WHERE c.id = ?",
          [this.lastID],
          (e, row) => {
            if (e) reject(e);
            else resolve(row);
          }
        );
      }
    });
  });
}

function removeFromCart(id) {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM cart WHERE id = ?", [id], (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

function checkout(cartItems, meta) {
  return new Promise((resolve, reject) => {
    const ids = cartItems.map(i => i.productId || i.id);
    if (ids.length === 0) return reject(new Error("empty cart"));
    const placeholders = ids.map(() => "?").join(",");
    db.all(`SELECT id, price FROM products WHERE id IN (${placeholders})`, ids, (err, rows) => {
      if (err) return reject(err);
      const priceMap = {};
      rows.forEach(r => (priceMap[r.id] = r.price));
      let total = 0;
      cartItems.forEach(item => {
        const id = item.productId || item.id;
        const qty = item.qty || 1;
        total += (priceMap[id] || 0) * qty;
      });
      const ts = new Date().toISOString();
      db.run("INSERT INTO receipts(total, timestamp, meta) VALUES(?, ?, ?)", [total, ts, JSON.stringify(meta)], function (e2) {
        if (e2) return reject(e2);
        db.run("DELETE FROM cart", [], (e3) => {
          if (e3) return reject(e3);
          resolve({ receiptId: this.lastID, total, timestamp: ts, meta });
        });
      });
    });
  });
}

export default {
  init,
  getProducts,
  getCart,
  addToCart,
  removeFromCart,
  checkout,
};
