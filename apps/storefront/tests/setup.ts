import fs from "node:fs";

const file = "/tmp/aranya-test.db";
for (const suffix of ["", "-wal", "-shm"]) {
  try {
    fs.unlinkSync(file + suffix);
  } catch {
    /* ignore */
  }
}
process.env.DATABASE_URL = `file:${file}`;
process.env.ORDER_TOKEN_SECRET = "test-order-secret";
