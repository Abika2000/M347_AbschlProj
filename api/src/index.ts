import fs from "fs";
import pg from "pg";
import { createApp } from "./app.js";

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

const app = createApp(db);

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

function shutdown() {
  server.close(() => db.end().then(() => process.exit(0)));
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
