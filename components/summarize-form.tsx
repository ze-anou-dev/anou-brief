"use client";

import { useState, type SubmitEvent } from "react";
import { MAX_TEXTS } from "@/lib/constants";
import { summarizeSchema } from "@/lib/schemas";

export function SummarizeForm() {
  const [ids, setIds] = useState([0]);
  const [nextId, setNextId] = useState(1);
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [formError, setFormError] = useState("");

  function addText() {
    setIds([...ids, nextId]);
    setNextId(nextId + 1);
  }

  function removeText(idToRemove: number) {
    setIds(ids.filter((id) => id !== idToRemove));
    setErrors({});
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const texts = formData.getAll("texts").map(String);
    const result = summarizeSchema.safeParse({ texts });

    if (!result.success) {
      const newErrors: Record<number, string> = {};
      let newFormError = "";
      for (const issue of result.error.issues) {
        const index = issue.path[1];
        if (typeof index === "number") {
          newErrors[index] = issue.message;
        } else {
          newFormError = issue.message;
        }
      }
      setErrors(newErrors);
      setFormError(newFormError);
      return;
    }

    setErrors({});
    setFormError("");
    // TODO: send the validated texts to the Server Action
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
            aria-invalid={errors[index] ? true : undefined}
            aria-describedby={errors[index] ? `text-${id}-error` : undefined}
          />
          {errors[index] && (
            <p id={`text-${id}-error`} role="alert">
              {errors[index]}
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

      {formError && <p role="alert">{formError}</p>}

      <button type="submit">Summarize</button>
    </form>
  );
}