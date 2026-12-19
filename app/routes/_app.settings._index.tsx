import { data } from "react-router";
import {
  Form,
  useActionData,
  useFormAction,
  useLoaderData,
  useNavigation,
} from "react-router";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";

import { eq } from "drizzle-orm";

import { db, schema } from "~/utils/db.server";
import { useDebounce } from "~/utils/useDebounce";
import { authenticate } from "~/utils/auth.server";
import { userSettingsSchema } from "~/shared/schema/user";
import { Label } from "~/components/ui/label";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { user } = await authenticate(request);

  if (!user) throw data({ message: "Something Went wrong!" });

  return { user };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { user } = await authenticate(request);

  const formData = await request.formData();

  const parseResult = userSettingsSchema.safeParse(
    Object.fromEntries(formData)
  );

  if (!parseResult.success) {
    return data(parseResult.error.flatten().fieldErrors, {
      status: 422,
    });
  }

  await db
    .update(schema.users)
    .set({
      firstName: parseResult.data.firstName,
      lastName: parseResult.data.lastName,
    })
    .where(eq(schema.users.id, user.id));

  return data(null, { status: 200 });
};

const GeneralSettings = () => {
  const navigation = useNavigation();
  const { user } = useLoaderData<typeof loader>();
  const errors = useActionData<typeof action>();
  const formAction = useFormAction(".");

  const isSaving = useDebounce({
    value: navigation.state !== "idle" && navigation.formAction === formAction,
    time: 500,
    unless: true,
  });

  return (
    <section>
      <Form method="POST">
        <div className="space-y-1">
          <Label className="min-w-[80px]" htmlFor="firstName">
            First name:
          </Label>
          <Input
            id="firstName"
            name="firstName"
            defaultValue={user.firstName}
            autoComplete="given-name"
            className="max-w-sm w-full"
          />
          <p className="mt-1 text-rose-500 text-sm font-medium">
            &nbsp;{errors?.firstName?.[0]}
          </p>
        </div>
        <div className="space-y-1 mt-3">
          <label className="min-w-[80px]" htmlFor="lastName">
            Last name:
          </label>
          <Input
            id="lastName"
            name="lastName"
            defaultValue={user.lastName}
            autoComplete="lastName"
            className="max-w-sm w-full"
          />
          <p className="mt-1 text-rose-500 text-sm font-medium">
            &nbsp;{errors?.lastName?.[0]}
          </p>
        </div>
        <div className="space-y-1 mt-3">
          <label className="min-w-[80px]">Email:</label>
          <Input
            name="email"
            defaultValue={user.email}
            className="max-w-sm w-full"
            disabled
            readOnly
          />
          <p className="text-slate-950/60 text-sm">
            Changing your email address currently is not supported.
          </p>
        </div>
        <Button className="mt-12 px-5 py-2">
          {isSaving ? "Saving..." : "Save"}
        </Button>
      </Form>
    </section>
  );
};

export default GeneralSettings;
