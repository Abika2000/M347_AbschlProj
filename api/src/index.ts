import fs from "fs";
import YAML from "yaml";
import swaggerUi from "swagger-ui-express";
import express from "express";

const app = express();
const router = express.Router();
router.get("/products", (req, res) => {
  res.json([
    { id: 1, name: "Product A" },
    { id: 2, name: "Product B" },
  ]);
});
app.use("/api", router);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const openapi = YAML.parse(fs.readFileSync("openapi.yaml", "utf8"));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi));

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
