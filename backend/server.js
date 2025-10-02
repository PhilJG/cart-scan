const express = require("express");
const cors = require("cors");
const multer = require("multer");
const sharp = require("sharp");
const OpenAI = require("openai");
const sqlite3 = require("sqlite3");
const path = require("path");
const fs = require("fs");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Check if OpenAI API key is configured
if (
  !process.env.OPENAI_API_KEY ||
  process.env.OPENAI_API_KEY === "your_openai_api_key_here"
) {
  console.warn(
    "⚠️  OpenAI API key not configured. Please set OPENAI_API_KEY in .env file"
  );
}

// Middleware
app.use(
  cors({
    origin: [
      "https://10.0.0.177:3000",
      "https://localhost:3000",
      "http://localhost:3000",
      "http://10.0.0.177:3000",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use("/uploads", express.static("uploads"));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "receipt-" + uniqueSuffix + ".jpg");
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
});

// Database setup
const db = new sqlite3.Database("grocery_scanner.db");

// Initialize database tables
db.serialize(() => {
  // Receipts table
  db.run(`
    CREATE TABLE IF NOT EXISTS receipts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      image_path TEXT NOT NULL,
      raw_text TEXT,
      processed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      total_amount REAL,
      store_name TEXT,
      purchase_date TEXT
    )
  `);

  // Items table
  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      receipt_id INTEGER,
      name TEXT NOT NULL,
      price REAL,
      quantity INTEGER DEFAULT 1,
      category TEXT,
      store_name TEXT,
      purchase_date TEXT,
      FOREIGN KEY (receipt_id) REFERENCES receipts (id)
    )
  `);
});

// ChatGPT Vision OCR processing function
async function processReceiptWithChatGPT(imagePath) {
  try {
    console.log("Processing receipt with ChatGPT Vision...");
    console.log("Image path:", imagePath);
    console.log("API Key configured:", !!process.env.OPENAI_API_KEY);

    // Read and encode the image as base64
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString("base64");
    console.log("Image size:", imageBuffer.length, "bytes");

    // Create a structured prompt for receipt parsing
    const prompt = `Analyze this grocery receipt image and extract the following information. Return ONLY valid JSON without any markdown formatting or code blocks:

{
  "storeName": "Store name from receipt",
  "totalAmount": "Total amount as number (e.g., 129.64)",
  "purchaseDate": "Purchase date if visible (YYYY-MM-DD format)",
  "items": [
    {
      "name": "Item name",
      "price": "Price as number (e.g., 23.90)",
      "quantity": 1,
      "category": "Category (e.g., Meat/Protein, Dairy/Cheese, Produce, Snacks, Pantry, Beverages, etc.)"
    }
  ],
  "rawText": "All text from the receipt"
}

Instructions:
- Extract ALL individual grocery items with their prices
- Categorize each item into appropriate categories:
  * Meat/Protein: chicken, beef, pork, fish, eggs, etc.
  * Dairy/Cheese: milk, cheese, yogurt, butter, etc.
  * Produce: fruits, vegetables, herbs, etc.
  * Snacks: chips, candy, cookies, crackers, etc.
  * Pantry: canned goods, pasta, rice, cereal, etc.
  * Beverages: drinks, juice, water, etc.
  * Frozen: frozen foods, ice cream, etc.
  * Bakery: bread, pastries, etc.
  * Health/Beauty: personal care items, vitamins, etc.
  * Household: cleaning supplies, paper products, etc.
  * Other: items that don't fit other categories
- Include items like meat, dairy, produce, snacks, etc.
- Exclude totals, taxes, discounts, payments, change
- Use the exact item names as they appear
- Convert all prices to numbers (remove $ signs)
- If you can't determine something, use null
- Be as accurate as possible with item names, prices, and categories
- Return ONLY the JSON object, no additional text or formatting`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Use the latest vision model
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: prompt,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      max_tokens: 2000,
      temperature: 0.1, // Low temperature for consistent results
    });

    console.log("ChatGPT API response received");
    console.log("Response status:", response.choices?.[0]?.finish_reason);

    const content = response.choices[0].message.content;
    console.log("ChatGPT Vision response:", content);

    // Try to parse the JSON response
    try {
      // Remove markdown code blocks if present
      let jsonContent = content.trim();
      if (jsonContent.startsWith("```json")) {
        jsonContent = jsonContent
          .replace(/^```json\s*/, "")
          .replace(/\s*```$/, "");
      } else if (jsonContent.startsWith("```")) {
        jsonContent = jsonContent.replace(/^```\s*/, "").replace(/\s*```$/, "");
      }

      const parsedData = JSON.parse(jsonContent);
      console.log("Successfully parsed JSON response");
      console.log("Parsed data:", JSON.stringify(parsedData, null, 2));
      return parsedData;
    } catch (parseError) {
      console.error("Failed to parse ChatGPT response as JSON:", parseError);
      console.error("Raw content that failed to parse:", content);
      // Fallback: return the raw text
      return {
        storeName: null,
        totalAmount: null,
        items: [],
        purchaseDate: null,
        rawText: content,
      };
    }
  } catch (error) {
    console.error("ChatGPT Vision error:", error);
    throw new Error(`ChatGPT Vision processing failed: ${error.message}`);
  }
}

// Test endpoint
app.get("/api/test", (req, res) => {
  console.log("Test endpoint hit!");
  res.json({
    message: "Backend is working!",
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.post("/api/upload-receipt", upload.single("receipt"), async (req, res) => {
  console.log("=== RECEIPT UPLOAD REQUEST ===");
  console.log("Headers:", req.headers);
  console.log("Body:", req.body);
  console.log("File:", req.file);

  try {
    if (!req.file) {
      console.log("ERROR: No file provided");
      return res.status(400).json({ error: "No image file provided" });
    }

    const imagePath = req.file.path;
    console.log("Processing receipt:", imagePath);

    // Process with ChatGPT Vision
    const parsedData = await processReceiptWithChatGPT(imagePath);
    console.log("ChatGPT Vision Result:", parsedData);

    // Validate parsed data
    if (!parsedData || (!parsedData.items && !parsedData.rawText)) {
      console.error("Invalid parsed data received:", parsedData);
      throw new Error("Failed to extract meaningful data from receipt");
    }

    // Save to database
    const receiptId = await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO receipts (filename, image_path, raw_text, total_amount, store_name, purchase_date)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          req.file.filename,
          imagePath,
          parsedData.rawText || JSON.stringify(parsedData),
          parsedData.totalAmount,
          parsedData.storeName,
          parsedData.purchaseDate,
        ],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });

    // Save items
    for (const item of parsedData.items || []) {
      db.run(
        `INSERT INTO items (receipt_id, name, price, quantity, category, store_name, purchase_date)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          receiptId,
          item.name,
          item.price,
          item.quantity || 1,
          item.category,
          parsedData.storeName,
          parsedData.purchaseDate,
        ]
      );
    }

    res.json({
      success: true,
      receiptId,
      data: {
        storeName: parsedData.storeName,
        totalAmount: parsedData.totalAmount,
        items: parsedData.items || [],
        rawText: parsedData.rawText || JSON.stringify(parsedData),
      },
    });
  } catch (error) {
    console.error("Error processing receipt:", error);
    res.status(500).json({ error: "Failed to process receipt" });
  }
});

app.get("/api/receipts", (req, res) => {
  db.all(
    `
    SELECT r.*, 
           COUNT(i.id) as item_count,
           GROUP_CONCAT(i.name, '|') as item_names
    FROM receipts r
    LEFT JOIN items i ON r.id = i.receipt_id
    GROUP BY r.id
    ORDER BY r.processed_at DESC
  `,
    (err, rows) => {
      if (err) {
        res.status(500).json({ error: "Failed to fetch receipts" });
      } else {
        res.json(rows);
      }
    }
  );
});

app.get("/api/receipts/:id", (req, res) => {
  const receiptId = req.params.id;

  db.get("SELECT * FROM receipts WHERE id = ?", [receiptId], (err, receipt) => {
    if (err) {
      res.status(500).json({ error: "Failed to fetch receipt" });
    } else if (!receipt) {
      res.status(404).json({ error: "Receipt not found" });
    } else {
      db.all(
        "SELECT * FROM items WHERE receipt_id = ?",
        [receiptId],
        (err, items) => {
          if (err) {
            res.status(500).json({ error: "Failed to fetch items" });
          } else {
            res.json({ ...receipt, items });
          }
        }
      );
    }
  });
});

app.get("/api/analytics", (req, res) => {
  const queries = [
    "SELECT COUNT(*) as total_receipts FROM receipts",
    "SELECT SUM(total_amount) as total_spent FROM receipts WHERE total_amount IS NOT NULL",
    "SELECT AVG(total_amount) as avg_receipt FROM receipts WHERE total_amount IS NOT NULL",
    "SELECT name, SUM(price * quantity) as total_spent FROM items GROUP BY name ORDER BY total_spent DESC LIMIT 10",
    "SELECT store_name, COUNT(*) as receipt_count FROM receipts WHERE store_name IS NOT NULL GROUP BY store_name ORDER BY receipt_count DESC LIMIT 5",
    "SELECT category, COUNT(*) as item_count, SUM(price * quantity) as total_spent FROM items WHERE category IS NOT NULL GROUP BY category ORDER BY total_spent DESC LIMIT 10",
  ];

  Promise.all(
    queries.map(
      (query) =>
        new Promise((resolve, reject) => {
          db.all(query, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
          });
        })
    )
  )
    .then((results) => {
      res.json({
        totalReceipts: results[0][0].total_receipts,
        totalSpent: results[1][0].total_spent || 0,
        avgReceipt: results[2][0].avg_receipt || 0,
        topItems: results[3],
        topStores: results[4],
        topCategories: results[5],
      });
    })
    .catch((err) => {
      res.status(500).json({ error: "Failed to fetch analytics" });
    });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT} on all interfaces`);
});
