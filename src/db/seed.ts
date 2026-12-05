import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
dotenv.config();

import { closeDb, getDbMode } from "./index";
import { ensureDatabaseReady } from "./bootstrap";

async function main() {
  console.log(`Seeding SARTAROSH database (mode=${getDbMode()})...`);
  await ensureDatabaseReady();
  console.log("Database schema and seed data ready.");
  await closeDb();
}

main().catch(async (err) => {
  console.error("Seed error:", err);
  await closeDb();
  process.exit(1);
});
