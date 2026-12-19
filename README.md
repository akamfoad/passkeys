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

2. Create the D1 database:

   ```sh
   pnpm exec cf d1 create passkeys
   ```

3. Put the database ID in `cloudflare.config.ts` (`DB` binding) and in the `db:migrate:local` script.

4. Apply the migrations to the remote database:

   ```sh
   pnpm exec cf d1 migrations apply <DATABASE_ID> --dir drizzle/migrations
   ```

5. Write the production values of the variables in `.dev.vars.example` to a file outside the repository.

6. Build and deploy:

   ```sh
   pnpm run build
   pnpm exec cf deploy --prebuilt --secrets-file <PATH_TO_SECRETS_FILE>
   ```

## Later deployments

```sh
pnpm run build
pnpm run deploy
```
