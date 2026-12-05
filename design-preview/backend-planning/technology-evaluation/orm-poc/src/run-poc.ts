import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { schemaTableCount } from "./drizzle/schema.ts";

const operations = await readFile(new URL("./drizzle/operations.ts", import.meta.url), "utf8");
const prismaSchema = await readFile(new URL("./prisma/schema.prisma", import.meta.url), "utf8");
assert.equal(schemaTableCount, 9);
for (const marker of ["ON CONFLICT", "remaining_uses > 0", "balance + $2 >= 0"]) assert.match(operations, new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
for (const model of ["User", "Product", "Order", "OrderItem", "Coupon", "CouponRedemption", "PointsLedger", "WalletLedger", "AuthSession"]) assert.match(prismaSchema, new RegExp(`model ${model}\\s`));
assert.match(prismaSchema, /@@unique\(\[userId, idempotencyKey\]\)/);
assert.match(prismaSchema, /idempotencyKey String @unique/);
console.log("Static ORM POC checks passed: both schemas cover the required domain tables and safety markers.");
if (!process.env.DATABASE_URL) console.log("INTEGRATION SKIPPED: DATABASE_URL is not set; no PostgreSQL transaction or concurrency result is claimed.");
else console.log("DATABASE_URL detected; no unknown database was migrated or mutated by this harness.");
