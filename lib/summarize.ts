import Anthropic from "@anthropic-ai/sdk";
import {
  SUMMARY_MAX_TOKENS,
  SUMMARY_MODEL,
  SUMMARY_SYSTEM_PROMPT,
} from "@/lib/summarize-config";

export async function summarizeTexts(texts: string[]): Promise<string> {
  const client = new Anthropic();

  const content = texts
    .map((text, index) => `<text id="${index + 1}">\n${text}\n</text>`)
    .join("\n\n");

  const message = await client.messages.create({
    model: SUMMARY_MODEL,
    max_tokens: SUMMARY_MAX_TOKENS,
    system: SUMMARY_SYSTEM_PROMPT,
    messages: [{ role: "user", content }],
  });

  console.log("Anthropic usage:", {
    input_tokens: message.usage.input_tokens,
    output_tokens: message.usage.output_tokens,
  });

  const summary = message.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("\n")
    .trim();

  if (!summary) {
    throw new Error("The model returned an empty summary");
  }

  return summary;
}