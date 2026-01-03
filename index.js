// index.js
const express = require("express");
const app = express();

app.use(express.json()); // to read JSON body

// In-memory "database"
let customers = [
  { id: 1, name: "Kasun", email: "kasun@gmail.com", phone: "0771234567" },
  { id: 2, name: "Nimal", email: "nimal@gmail.com", phone: "0719876543" },
];

// Helper: generate next id
function getNextId() {
  if (customers.length === 0) return 1;
  return Math.max(...customers.map((c) => c.id)) + 1;
}

/**
 * GET /api/customers
 * Optional query: ?q=kasun (search by name/email/phone)
 */
app.get("/api/customers", (req, res) => {
  const q = (req.query.q || "").toLowerCase().trim();

  if (!q) {
    return res.status(200).json({
      message: "Customers fetched",
      count: customers.length,
      data: customers,
    });
  }

  const filtered = customers.filter((c) => {
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  return res.status(200).json({
    message: "Customers fetched (filtered)",
    count: filtered.length,
    data: filtered,
  });
});

/**
 * GET /api/customers/:id
 */
app.get("/api/customers/:id", (req, res) => {
  const id = Number(req.params.id);
  const customer = customers.find((c) => c.id === id);

  if (!customer) {
    return res.status(404).json({ message: "Customer not found" });
  }

  return res.status(200).json({ message: "Customer fetched", data: customer });
});

/**
 * POST /api/customers
 * Body: { name, email, phone }
 */
app.post("/api/customers", (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      message: "Validation error",
      error: "name and email are required",
    });
  }

  const exists = customers.some(
    (c) => (c.email || "").toLowerCase() === String(email).toLowerCase()
  );
  if (exists) {
    return res.status(409).json({ message: "Email already exists" });
  }

  const newCustomer = {
    id: getNextId(),
    name: String(name).trim(),
    email: String(email).trim(),
    phone: phone ? String(phone).trim() : "",
  };

  customers.push(newCustomer);

  return res.status(201).json({
    message: "Customer created",
    data: newCustomer,
  });
});

/**
 * PUT /api/customers/:id
 * Body: { name?, email?, phone? }
 */
app.put("/api/customers/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = customers.findIndex((c) => c.id === id);

  if (idx === -1) {
    return res.status(404).json({ message: "Customer not found" });
  }

  const { name, email, phone } = req.body;

  // If updating email, check duplicates
  if (email) {
    const emailExists = customers.some(
      (c) =>
        c.id !== id &&
        (c.email || "").toLowerCase() === String(email).toLowerCase()
    );
    if (emailExists) {
      return res.status(409).json({ message: "Email already exists" });
    }
  }

  customers[idx] = {
    ...customers[idx],
    ...(name !== undefined ? { name: String(name).trim() } : {}),
    ...(email !== undefined ? { email: String(email).trim() } : {}),
    ...(phone !== undefined ? { phone: String(phone).trim() } : {}),
  };

  return res.status(200).json({
    message: "Customer updated",
    data: customers[idx],
  });
});

/**
 * DELETE /api/customers/:id
 */
app.delete("/api/customers/:id", (req, res) => {
  const id = Number(req.params.id);
  const exists = customers.some((c) => c.id === id);

  if (!exists) {
    return res.status(404).json({ message: "Customer not found" });
  }

  customers = customers.filter((c) => c.id !== id);

  return res.status(200).json({
    message: "Customer deleted",
    deletedId: id,
  });
});

// Basic health route
app.get("/", (req, res) => {
  res.status(200).send("Express API is running ✅");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
