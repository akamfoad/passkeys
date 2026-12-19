import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./workers/app.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "passkeys",
    entrypoint,
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    env: {
      DB: bindings.d1({
        name: "passkeys",
        // TODO: replace with the ID that `cf d1 create passkeys` prints.
        // The local database and `cf d1 migrations apply` use this ID too.
        id: "00000000000000000000000000000000",
      }),
      // Values come from `.dev.vars` in development
      // and from `cf deploy --secrets-file` in production.
      EMAIL_FROM: bindings.secret(),
      HOST_BASE_URL: bindings.secret(),
      COOKIE_DOMAIN: bindings.secret(),
      COOKIE_SECRET: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),
      PASSKEY_RP_NAME: bindings.secret(),
      PASSKEY_RP_ID: bindings.secret(),
      PASSKEY_RP_ORIGIN: bindings.secret(),
    },
  },
});
