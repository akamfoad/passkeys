# Passkeys

A React Router app that runs on Cloudflare Workers. The database is Cloudflare D1, with Drizzle ORM.

## Requirements

- Node.js 22.19 or later
- pnpm

## Local development

1. Install the dependencies:

   ```sh
   pnpm install
   ```

2. Copy `.dev.vars.example` to `.dev.vars` and set the values.

3. Create the local database tables:

   ```sh
   pnpm run db:migrate:local
   ```

4. Start the development server:

   ```sh
   pnpm run dev
   ```

The app runs at http://localhost:5173.

## Database changes

1. Change `app/db/schema.ts`.
2. Generate a migration:

   ```sh
   pnpm run db:generate
   ```

3. Apply it locally with `pnpm run db:migrate:local`.

## First deployment

1. Sign in:

   ```sh
   pnpm exec cf auth login
   ```

2. Apply the migrations to the remote database:

   ```sh
   pnpm exec cf d1 migrations apply <DATABASE_ID> --dir drizzle/migrations
   ```

3. Import the data from the old Neon Postgres database. Refer to [Import data from Neon](#import-data-from-neon).

4. Write the production values of the variables in `.dev.vars.example` to a file outside the repository.

5. Build and deploy:

   ```sh
   pnpm run build
   pnpm exec cf deploy --prebuilt --secrets-file <PATH_TO_SECRETS_FILE>
   ```

## Import data from Neon

Do this one time, on an empty database, after the schema migrations.

1. Export the data. Use the non-pooling connection string:

   ```sh
   NEON_DATABASE_URL=<POSTGRES_URL_NON_POOLING> node scripts/exportNeonToD1.mjs
   ```

   The script writes `neon-export/0000_neon_data.sql`. The file has password hashes, so git ignores it.

2. Import the file:

   ```sh
   pnpm exec cf d1 migrations apply <DATABASE_ID> --dir neon-export --table d1_data_imports
   ```

   Add `--local` to test the import on the local database first. The `d1_data_imports` table records the import, so a second run does nothing.

3. Delete the `neon-export` folder.

## Later deployments

```sh
pnpm run build
pnpm run deploy
```
