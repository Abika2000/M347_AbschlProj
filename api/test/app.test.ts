import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import type { Pool } from "pg";
import { createApp } from "../src/app.js";

const db = {
  query: async () => {
    throw new Error("Die Datenbank darf in diesen Tests nicht aufgerufen werden");
  },
} as unknown as Pool;

const app = createApp(db);

test("GET /health gibt status ok zurueck", async () => {
  const res = await request(app).get("/health");
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: "ok" });
});

const invalidProducts = [
  {},
  { name: "", price: 1, stock: 1 },
  { name: "Banane", price: -1, stock: 1 },
  { name: "Banane", price: 1, stock: 1.5 },
  { name: "Banane", price: 1, stock: -1 },
];

for (const body of invalidProducts) {
  test(`POST /api/products mit ${JSON.stringify(body)} gibt 400`, async () => {
    const res = await request(app).post("/api/products").send(body);
    assert.equal(res.status, 400);
  });
}

const invalidOrders = [
  {},
  { productId: "1", quantity: 1 },
  { productId: 1, quantity: 0 },
  { productId: 1, quantity: 1.5 },
];

for (const body of invalidOrders) {
  test(`POST /api/orders mit ${JSON.stringify(body)} gibt 400`, async () => {
    const res = await request(app).post("/api/orders").send(body);
    assert.equal(res.status, 400);
  });
}
