import * as z from "zod";
import { MAX_TEXTS, MAX_TEXT_LENGTH } from "@/lib/constants";

export const summarizeSchema = z.object({
  texts: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Text cannot be empty")
        .max(
          MAX_TEXT_LENGTH,
          `Text cannot exceed ${MAX_TEXT_LENGTH} characters`,
        ),
    )
    .min(1, "Add at least one text")
    .max(MAX_TEXTS, `You can send at most ${MAX_TEXTS} texts`),
});

export type SummarizeInput = z.infer<typeof summarizeSchema>;

export type FormErrors = {
  textErrors: Record<number, string>;
  formError: string;
};

export function getFormErrors(error: z.ZodError): FormErrors {
  const textErrors: Record<number, string> = {};
  let formError = "";

  for (const issue of error.issues) {
    const index = issue.path[1];
    if (typeof index === "number") {
      textErrors[index] = issue.message;
    } else {
      formError = issue.message;
    }
  }

  return { textErrors, formError };
}