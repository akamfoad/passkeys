import {
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { data } from "react-router";
import type { ActionFunctionArgs } from "react-router";

import { eq } from "drizzle-orm";

import { db, schema } from "~/utils/db.server";
import { tokenCookie, twoFactorAuthCookie } from "~/utils/token.server";
import { rpID, type Authenticator, rpOrigin } from "~/utils/passkeys.server";

export const loader = async () => {
  const options = await generateAuthenticationOptions({
    userVerification: "preferred",
  });

  return { options };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { asseResp: body, challenge: expectedChallenge } =
    (await request.json()) as {
      asseResp: Parameters<typeof verifyAuthenticationResponse>[0]["response"];
      challenge: string;
    };
  if (!body.id) {
    return data(
      { error: `'id' is required, ${body.id} was provided` },
      { status: 400 }
    );
  }
  const authenticator = (await db.query.authenticators.findFirst({
    where: eq(schema.authenticators.credentialID, body.id),
  })) as unknown as Authenticator;

  if (!authenticator) {
    throw data(
      {
        message:
          "Couldn't find any match for the provided passkey, make sure to use a passkey connected to your account.",
      },
      { status: 401 }
    );
  }

  let verification;

  try {
    verification = await verifyAuthenticationResponse({
      response: body,
      expectedChallenge,
      expectedOrigin: rpOrigin,
      expectedRPID: rpID,
      authenticator,
    });
  } catch (error) {
    console.error(error);
    return data({ error: (error as Error).message }, { status: 400 });
  }

  const { verified, authenticationInfo } = verification;

  if (verified && authenticationInfo !== undefined) {
    const [{ userId }] = await db
      .update(schema.authenticators)
      .set({ counter: authenticationInfo.newCounter })
      .where(eq(schema.authenticators.credentialID, body.id))
      .returning({ userId: schema.authenticators.userId });

    const headers = new Headers();
    headers.append("Set-Cookie", await tokenCookie.serialize(userId));
    headers.append("Set-Cookie", await twoFactorAuthCookie.serialize(true));

    return data({ verified }, { headers });
  }

  return data({ message: "Something went wrong" }, { status: 500 });
};
