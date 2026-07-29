 const express = require("express");
const { createClient } = require("redis");

const app = express();
app.use(express.json());

// ---------------------------
// Redis Connection
// ---------------------------
const redisClient = createClient({
  url: "redis://localhost:6379",
});

redisClient.on("error", (err) => {
  console.error("❌ Redis Error:", err);
});

// ---------------------------
// Fake Database
// ---------------------------
const database = {
  101: {
    id: 101,
    name: "Laptop",
    price: 50000,
  },
  102: {
    id: 102,
    name: "Mobile",
    price: 30000,
  },
  103: {
    id: 103,
    name: "Headphones",
    price: 2000,
  },
};

// Simulate a slow database query
function getProductFromDatabase(id) {
  return new Promise((resolve) => {
    console.log("📀 Fetching product from DATABASE...");

    setTimeout(() => {
      resolve(database[id] || null);
    }, 3000);
  });
}

// ---------------------------
// Home Route
// ---------------------------
app.get("/", (req, res) => {
  res.send("🚀 Redis Cache Demo Server is Running");
});

// ---------------------------
// Get Product (Cache Example)
// ---------------------------
app.get("/product/:id", async (req, res) => {
  try {
    const id = req.params.id;

    console.log("\n==============================");
    console.log("Incoming Request:", id);

    // Step 1 - Check Redis
    const cachedProduct = await redisClient.get(`product:${id}`);

    if (cachedProduct) {
      console.log("⚡ CACHE HIT");

      return res.json({
        source: "Redis Cache",
        product: JSON.parse(cachedProduct),
      });
    }

    console.log("❌ CACHE MISS");

    // Step 2 - Read from Database
    const product = await getProductFromDatabase(id);

    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
      });
    }

    // Step 3 - Save in Redis for 30 seconds
    await redisClient.set(
      `product:${id}`,
      JSON.stringify(product),
      {
        EX: 30, // TTL = 30 seconds
      }
    );

    console.log("✅ Product Cached for 30 Seconds");

    res.json({
      source: "Database",
      product,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// ---------------------------
// Clear Cache
// ---------------------------
app.delete("/cache/:id", async (req, res) => {
  await redisClient.del(`product:${req.params.id}`);

  res.json({
    message: `Cache cleared for Product ${req.params.id}`,
  });
});

// ---------------------------
// Start Server
// ---------------------------
async function startServer() {
  try {
    await redisClient.connect();

    console.log("✅ Connected to Redis");

    app.listen(3000, () => {
      console.log("🚀 Server running at http://localhost:3000");
    });

  } catch (err) {
    console.error("Server Startup Failed:", err);
  }
}

startServer();
