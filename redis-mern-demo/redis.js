const express = require("express");
const { createClient } = require("redis");
const app = express();
app.use(express.json());
const redisClient = createClient({ url: "redis://localhost:6379" });
redisClient.on("error", (err) => console.log("Redis error:", err));

// ---- in-memory "cart" to show the STATEFUL (bad) version ----
const cartStoreInMemory = {}; // lives only in THIS Node process
function addToCartStateful(userId, item) {
if (!cartStoreInMemory[userId]) cartStoreInMemory[userId] = [];
cartStoreInMemory[userId].push(item);
}

// ---- Redis-backed "cart" to show the STATELESS (good) version ----
async function addToCartStateless(userId, item) {
await redisClient.rPush(`cart:${userId}`, item);
}
async function getCartStateless(userId) {
return redisClient.lRange(`cart:${userId}`, 0, -1);
}

async function main() {
await redisClient.connect();

addToCartStateful("user123", "shoes");
console.log("In-memory cart (stateful):", cartStoreInMemory);

await addToCartStateless("user123", "shoes");
await addToCartStateless("user123", "socks");
const cart = await getCartStateless("user123");
console.log("Redis cart (stateless):", cart);

await redisClient.quit();
}

main();