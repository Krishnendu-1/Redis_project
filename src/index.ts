import express, { Request, Response } from "express";
import { createClient } from "redis";

const app = express();
const PORT = 5000;


const redisClient = createClient();

redisClient.on("error", (err) => console.error("Redis Error:", err));





//*This is IIFE(immediately invoked function expression) which runs the async code immediately */
// (async () => {
//   await redisClient.connect();
//   console.log("✅ Connected to Redis");
// })();


async function connectRedis() {
    try {
        await redisClient.connect();
        console.log("✅ Connected to Redis");
        //*Most use-cases (cache, sessions, rate-limiting) → TTL is essential. */
        await redisClient.set("session:01", "Krishnendu", { EX: 60 }); // auto-delete after 60s

    } catch (error) {
        console.error("Redis Connection Error:", error);
        setTimeout(connectRedis, 6000); // Retry after 6 seconds
        
    }
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json(
{
    limit:"15kb",
    }
));










app.get("/", (req: Request, res: Response) => {
  res.send("Redis project with Node.js+Express+TypeScript");
});

// Store value in Redis
app.post("/set", async (req: Request, res: Response) => {
  const { key, value } = req.body;
  await redisClient.set(key, value);
  res.json({ message: `Stored {${key}:${value}} in Redis` });
});

// Fetch value from Redis
app.get("/get/:key", async (req: Request, res: Response) => {
  const value = await redisClient.get(req.params.key);
  res.json({ key: req.params.key, value });
});

// Increment Counter Example
app.post("/increment", async (req: Request, res: Response) => {
  const newValue = await redisClient.incr("counter");
  res.json({ counter: newValue });
});
app.post("/decrement", async (req: Request, res: Response) => {
  const newValue = await redisClient.decr("counter");
  res.json({ counter: newValue });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
