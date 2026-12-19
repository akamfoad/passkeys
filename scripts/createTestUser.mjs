import { execFileSync } from "node:child_process";
import bcrypt from "bcryptjs";

// Matches the D1 binding ID in cloudflare.config.ts.
const LOCAL_DB_ID = "c832e997-cc3f-464d-a935-6c1463521ee1";

const hashedPassword = bcrypt.hashSync("0123456789", 10);

const sql = `INSERT INTO "User" (firstName, lastName, password, email, isVerified)
VALUES ('Test', 'User', '${hashedPassword}', 'test@akamfoad.dev', 1);`;

execFileSync("pnpm", ["exec", "cf", "d1", "raw", LOCAL_DB_ID, "--local", "--sql", sql], {
  stdio: "inherit",
});
