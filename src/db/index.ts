import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const global_ = globalThis as unknown as { pool?: Pool };

// Le pool ne se connecte qu'à la première requête : le build fonctionne sans base.
const pool = global_.pool ?? new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
if (process.env.NODE_ENV !== "production") global_.pool = pool;

export const db = drizzle(pool, { schema });
