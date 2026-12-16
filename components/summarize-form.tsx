"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { MAX_TEXTS } from "@/lib/constants";
import { getFormErrors, summarizeSchema, type FormErrors } from "@/lib/schemas";

const NO_ERRORS: FormErrors = { textErrors: {}, formError: "" };
const GENERIC_ERROR =
  "Something went wrong. Please reload the page and try again.";

export function SummarizeForm() {
  const [ids, setIds] = useState([0]);
  const [nextId, setNextId] = useState(1);
  const [errors, setErrors] = useState<FormErrors>(NO_ERRORS);
  const [isPending, startTransition] = useTransition();

  function addText() {
    setIds([...ids, nextId]);
    setNextId(nextId + 1);
  }

  function removeText(idToRemove: number) {
    setIds(ids.filter((id) => id !== idToRemove));
    setErrors(NO_ERRORS);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const texts = formData.getAll("texts").map(String);
    const result = summarizeSchema.safeParse({ texts });

    if (!result.success) {
      setErrors(getFormErrors(result.error));
      return;
    }

    setErrors(NO_ERRORS);

    startTransition(async () => {
      try {
        const response = await fetch("/api/summarize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ texts: result.data.texts }),
        });
        const data = await response.json();

        if (!response.ok) {
          setErrors(
            data.errors ?? {
              textErrors: {},
              formError: data.error ?? GENERIC_ERROR,
            },
          );
        }
      } catch (error) {
        console.error("Summarize request failed:", error);
        setErrors({ textErrors: {}, formError: GENERIC_ERROR });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {ids.map((id, index) => (
        <div key={id} className="flex flex-col gap-2">
          <label htmlFor={`text-${id}`}>Text {index + 1}</label>
          <textarea
            id={`text-${id}`}
            name="texts"
            rows={6}
            aria-invalid={errors.textErrors[index] ? true : undefined}
            aria-describedby={
              errors.textErrors[index] ? `text-${id}-error` : undefined
            }
          />
          {errors.textErrors[index] && (
            <p id={`text-${id}-error`} role="alert">
              {errors.textErrors[index]}
            </p>
          )}
          {ids.length > 1 && (
            <button type="button" onClick={() => removeText(id)}>
              Remove text {index + 1}
            </button>
          )}
        </div>
      ))}

      <button
        type="button"
        onClick={addText}
        disabled={ids.length >= MAX_TEXTS}
      >
        Add text
      </button>

      {errors.formError && <p role="alert">{errors.formError}</p>}

      <button type="submit" disabled={isPending}>
        {isPending ? "Summarizing..." : "Summarize"}
      </button>
    </form>
  );
}