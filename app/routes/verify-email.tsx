import { redirect } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

import { eq } from "drizzle-orm";

import { db, schema } from "~/utils/db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { searchParams } = new URL(request.url);
  const verificationCode = searchParams.get("code");

  if (verificationCode === null) {
    return redirect("/login");
  }

  try {
    const [user] = await db
      .update(schema.users)
      .set({ isVerified: true })
      .where(eq(schema.users.verificationCode, verificationCode))
      .returning({ firstName: schema.users.firstName });

    if (user === undefined) return redirect("/login");

    const { firstName } = user;

    const sp = new URLSearchParams();
    sp.set("congratulations", firstName);

    return redirect(`/login?${sp.toString()}`);
  } catch (error) {
    console.log(error);
    return redirect("/login");
  }
};
