"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getFormErrors, summarizeSchema, type FormErrors } from "@/lib/schemas";

export type SummarizeResult =
  | { success: true }
  | { success: false; errors: FormErrors };

export async function summarizeAction(
  input: unknown,
): Promise<SummarizeResult> {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return {
      success: false,
      errors: { textErrors: {}, formError: "You must be signed in" },
    };
  }

  const result = summarizeSchema.safeParse(input);

  if (!result.success) {
    return { success: false, errors: getFormErrors(result.error) };
  }

  return { success: true };
}