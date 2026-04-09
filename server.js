require("dotenv").config();

const express = require("express");
const path = require("path");
const cors = require("cors");
const pool = require("./src/config/db");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, message: "Server and database are connected." });
  } catch (error) {
    res.status(500).json({ ok: false, message: "Database connection failed." });
  }
});

app.get("/api/products", async (_req, res) => {
  try {
    const [products] = await pool.query(
      "SELECT id, name, category, description, price, image_url, stock, badge FROM products ORDER BY id ASC"
    );
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: "Unable to load products." });
  }
});

app.post("/api/contact", async (req, res) => {
  const { name, email, phone, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Name, email, and message are required." });
  }

  try {
    await pool.query(
      "INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)",
      [name, email, phone || "", message]
    );
    res.status(201).json({ message: "Your message has been sent successfully." });
  } catch (error) {
    res.status(500).json({ message: "Unable to save your message right now." });
  }
});

app.post("/api/orders", async (req, res) => {
  const { customer, items } = req.body;

  if (!customer || !customer.name || !customer.email || !customer.address) {
    return res.status(400).json({ message: "Customer name, email, and address are required." });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "At least one order item is required." });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    let totalAmount = 0;
    const preparedItems = [];

    for (const item of items) {
      const quantity = Number(item.quantity);
      if (!item.productId || Number.isNaN(quantity) || quantity < 1) {
        throw new Error("Invalid cart item.");
      }

      const [rows] = await connection.query(
        "SELECT id, name, price, stock FROM products WHERE id = ? LIMIT 1",
        [item.productId]
      );

      if (rows.length === 0) {
        throw new Error("Product not found.");
      }

      const product = rows[0];
      if (product.stock < quantity) {
        throw new Error(`Insufficient stock for ${product.name}.`);
      }

      const itemTotal = Number(product.price) * quantity;
      totalAmount += itemTotal;
      preparedItems.push({
        productId: product.id,
        productName: product.name,
        quantity,
        price: Number(product.price),
        itemTotal
      });
    }

    const [orderResult] = await connection.query(
      `INSERT INTO orders
      (customer_name, customer_email, customer_phone, customer_address, customer_city, customer_note, total_amount, order_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        customer.name,
        customer.email,
        customer.phone || "",
        customer.address,
        customer.city || "",
        customer.note || "",
        totalAmount,
        "Placed"
      ]
    );

    for (const item of preparedItems) {
      await connection.query(
        `INSERT INTO order_items
        (order_id, product_id, product_name, quantity, price, item_total)
        VALUES (?, ?, ?, ?, ?, ?)`,
        [orderResult.insertId, item.productId, item.productName, item.quantity, item.price, item.itemTotal]
      );

      await connection.query("UPDATE products SET stock = stock - ? WHERE id = ?", [
        item.quantity,
        item.productId
      ]);
    }

    await connection.commit();

    res.status(201).json({
      message: "Order placed successfully.",
      orderId: orderResult.insertId
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: error.message || "Unable to place order." });
  } finally {
    connection.release();
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
