const http = require("http");
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

const PORT = 3000;

/* ===============================
   Environment variables
================================ */
const DB_USER = process.env.MONGO_DB_USERNAME || "admin";
const DB_PASS = process.env.MONGO_DB_PWD || "supersecret";

/* ===============================
   Database config
================================ */
const databaseName = "my-db";
const collectionName = "my-collection";

const mongoUrl =
  `mongodb://${DB_USER}:${DB_PASS}@mongodb:27017/${databaseName}?authSource=admin`;

const client = new MongoClient(mongoUrl);

/* ===============================
   HTTP server
================================ */
const server = http.createServer(async (req, res) => {
  try {
    // Serve homepage
    if (req.url === "/" && req.method === "GET") {
      const indexPath = path.join(__dirname, "index.html");
      const html = fs.readFileSync(indexPath, "utf-8");

      res.writeHead(200, { "Content-Type": "text/html" });
      return res.end(html);
    }

    // API endpoint to fetch MongoDB data
    if (req.url === "/fetch-data" && req.method === "GET") {
      await client.connect();

      const db = client.db(databaseName);
      const collection = db.collection(collectionName);

      const data = await collection.findOne({});

      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(JSON.stringify(data || {}));
    }

    // Fallback
    res.writeHead(404);
    res.end("Not Found");
  } catch (err) {
    console.error(err);
    res.writeHead(500);
    res.end("Server Error");
  }
});

/* ===============================
   Start server
================================ */
server.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});
