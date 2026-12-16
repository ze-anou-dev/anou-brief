import { auth } from "@/lib/auth";
import { getFormErrors, summarizeSchema } from "@/lib/schemas";
import { summarizeTexts } from "@/lib/summarize";

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return Response.json({ error: "You must be signed in" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body" }, { status: 400 });
  }

  const result = summarizeSchema.safeParse(body);

  if (!result.success) {
    return Response.json(
      { errors: getFormErrors(result.error) },
      { status: 400 },
    );
  }

  try {
    const summary = await summarizeTexts(result.data.texts);
    return Response.json({ summary });
  } catch (error) {
    console.error("Summarize failed:", error);
    return Response.json(
      { error: "Could not generate the summary. Please try again." },
      { status: 502 },
    );
  }
}