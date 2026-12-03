import fs from "fs";
import YAML from "yaml";
import swaggerUi from "swagger-ui-express";
import express from "express";
import pg from "pg";

pg.types.setTypeParser(pg.types.builtins.NUMERIC, Number);

const passwordFile = process.env.DB_PASSWORD_FILE;
if (!passwordFile) {
  console.error("Fehler: DB_PASSWORD_FILE ist nicht gesetzt");
  process.exit(1);
}

const db = new pg.Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: fs.readFileSync(passwordFile, "utf8").trim(),
});

const app = express();
app.use(express.json());

const router = express.Router();

router.get("/products", async (req, res) => {
  const result = await db.query("SELECT * FROM products ORDER BY id");
  res.json(result.rows);
});

router.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  const result = Number.isInteger(id)
    ? await db.query("SELECT * FROM products WHERE id = $1", [id])
    : { rows: [] };
  if (result.rows.length === 0) {
    res.status(404).json({ error: "Produkt nicht gefunden" });
    return;
  }
  res.json(result.rows[0]);
});

router.post("/products", async (req, res) => {
  const { name, price, stock } = req.body ?? {};
  if (typeof name !== "string" || name === "" || !(price >= 0) || !Number.isInteger(stock) || stock < 0) {
    res.status(400).json({ error: "name, price und stock sind ungueltig" });
    return;
  }
  const result = await db.query(
    "INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING *",
    [name, price, stock],
  );
  res.status(201).json(result.rows[0]);
});

router.get("/orders", async (req, res) => {
  const result = await db.query("SELECT * FROM orders ORDER BY id");
  res.json(result.rows);
});

router.post("/orders", async (req, res) => {
  const { productId, quantity } = req.body ?? {};
  if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
    res.status(400).json({ error: "productId und quantity sind ungueltig" });
    return;
  }
  const result = await db.query(
    `WITH product AS (
       UPDATE products SET stock = stock - $2
       WHERE id = $1 AND stock >= $2
       RETURNING id, price
     )
     INSERT INTO orders (product_id, quantity, total)
     SELECT id, $2, price * $2 FROM product
     RETURNING *`,
    [productId, quantity],
  );
  if (result.rows.length === 0) {
    const product = await db.query("SELECT id FROM products WHERE id = $1", [productId]);
    if (product.rows.length === 0) {
      res.status(404).json({ error: "Produkt nicht gefunden" });
    } else {
      res.status(409).json({ error: "Nicht genug an Lager" });
    }
    return;
  }
  res.status(201).json(result.rows[0]);
});

app.use("/api", router);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const openapi = YAML.parse(fs.readFileSync("openapi.yaml", "utf8"));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi));

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

function shutdown() {
  server.close(() => db.end().then(() => process.exit(0)));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
