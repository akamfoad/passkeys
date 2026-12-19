import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./workers/app.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "passkeys",
    entrypoint,
    compatibilityDate: "2026-12-01",
    compatibilityFlags: ["nodejs_compat"],
    observability: { enabled: true },
    // Also turns off the workers.dev URL. Passkeys and cookies only work on this domain.
    domains: ["passkeys.akamfoad.dev"],
    env: {
      DB: bindings.d1({
        name: "passkeys",
        // The local database and `cf d1 migrations apply` use this ID too.
        id: "c832e997-cc3f-464d-a935-6c1463521ee1",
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
