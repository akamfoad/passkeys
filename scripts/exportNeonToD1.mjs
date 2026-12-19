// Exports the Neon Postgres data to a SQL file for D1.
//
// Usage:
//   NEON_DATABASE_URL=<postgres-url> node scripts/exportNeonToD1.mjs [output-dir]
//
// Then apply the file with `cf d1 migrations apply` (refer to the README).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";

const DATABASE_URL = process.env.NEON_DATABASE_URL;
const OUTPUT_DIR = process.argv[2] ?? "neon-export";
const OUTPUT_FILE = path.join(OUTPUT_DIR, "0000_neon_data.sql");

if (!DATABASE_URL) {
  console.error("Set NEON_DATABASE_URL to the Postgres connection string.");
  process.exit(1);
}

// Prisma stores DateTime as `timestamp without time zone` in UTC.
// By default, pg parses that type as local time.
pg.types.setTypeParser(pg.types.builtins.TIMESTAMP, (value) => {
  return new Date(`${value.replace(" ", "T")}Z`);
});

// Parents come before children, because Authenticator references User.
const TABLES = [
  {
    name: "User",
    columns: [
      "id",
      "firstName",
      "lastName",
      "password",
      "email",
      "verificationCode",
      "isVerified",
      "currentChallenge",
      "otp_enabled",
      "otp_verified",
      "otp_hex",
      "otp_auth_url",
    ],
  },
  {
    name: "ForgetPassword",
    columns: ["id", "verificationCode", "email", "isVerified", "createdAt"],
  },
  {
    name: "Authenticator",
    columns: [
      "id",
      "userId",
      "name",
      "credentialID",
      "credentialPublicKey",
      "counter",
      "createdAt",
      "lastUsedAt",
      "credentialDeviceType",
      "credentialBackedUp",
      "transports",
    ],
  },
];

const quoteIdentifier = (name) => `"${name.replaceAll('"', '""')}"`;

const toSqlLiteral = (value) => {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (typeof value === "number" || typeof value === "bigint") {
    return String(value);
  }
  // Drizzle reads these columns as `timestamp_ms`.
  if (value instanceof Date) return String(value.getTime());
  if (Buffer.isBuffer(value)) return `X'${value.toString("hex")}'`;
  if (typeof value === "string") return `'${value.replaceAll("'", "''")}'`;
  throw new Error(`Unsupported value type: ${typeof value}`);
};

const client = new pg.Client({ connectionString: DATABASE_URL });
await client.connect();

const statements = [];
try {
  for (const table of TABLES) {
    const columnList = table.columns.map(quoteIdentifier).join(", ");
    const { rows } = await client.query(
      `SELECT ${columnList} FROM ${quoteIdentifier(table.name)} ORDER BY "id"`
    );

    for (const row of rows) {
      const values = table.columns.map((column) => {
        // pg returns BIGINT as a string, to keep its precision.
        if (table.name === "Authenticator" && column === "counter") {
          return BigInt(row[column]);
        }
        return row[column];
      });
      statements.push(
        `INSERT INTO ${quoteIdentifier(table.name)} (${columnList}) VALUES (${values
          .map(toSqlLiteral)
          .join(", ")});`
      );
    }

    console.log(`${table.name}: ${rows.length} rows`);
  }
} finally {
  await client.end();
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_FILE, `${statements.join("\n")}\n`);
console.log(`Wrote ${OUTPUT_FILE}`);
