// server.js
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("mongodb+srv://sabinazhumagaliyeva22_db_user:sdlqf22s@cluster0.vauwkha.mongodb.net/practice11?retryWrites=true&w=majority&appName=Cluster0");
  process.exit(1);
}

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

const Item = mongoose.model("Item", itemSchema);

app.get("/", (req, res) => {
  res.json({ message: "API is running ✅" });
});

app.get("/api/items", async (req, res) => {
  const items = await Item.find().sort({ createdAt: -1 });
  res.json(items);
});

app.get("/api/items/:id", async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json(item);
});

app.post("/api/items", async (req, res) => {
  const { name, price } = req.body;
  if (name == null || price == null) {
    return res.status(400).json({ error: "name and price are required" });
  }
  const created = await Item.create({ name, price });
  res.status(201).json(created);
});

app.put("/api/items/:id", async (req, res) => {
  const { name, price } = req.body;

  const updated = await Item.findByIdAndUpdate(
    req.params.id,
    { name, price },
    { new: true, runValidators: true }
  );

  if (!updated) return res.status(404).json({ error: "Item not found" });
  res.json(updated);
});

app.delete("/api/items/:id", async (req, res) => {
  const deleted = await Item.findByIdAndDelete(req.params.id);
  if (!deleted) return res.status(404).json({ error: "Item not found" });
  res.json({ message: "Deleted ✅", id: req.params.id });
});

connectDB().then(() => {
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
});

// Version endpoint
app.get("/version", (req, res) => {
  res.json({
    version: "1.1",
    updatedAt: "2026-01-18",
  });
});

