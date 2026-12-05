import { sql } from "drizzle-orm";
export const orderIdempotencySql = sql`INSERT INTO orders (id, idempotency_key, payload_hash)
VALUES (gen_random_uuid(), $1, $2) ON CONFLICT (idempotency_key) DO NOTHING`;
export const couponClaimSql = sql`UPDATE coupons SET remaining_uses = remaining_uses - 1
WHERE id = $1 AND remaining_uses > 0 RETURNING id`;
export const walletDebitSql = sql`UPDATE wallet_balances SET balance = balance + $2
WHERE user_id = $1 AND balance + $2 >= 0 RETURNING balance`;
export const requiredSqlSafetyMarkers = ["ON CONFLICT", "remaining_uses > 0", "balance + $2 >= 0"];
