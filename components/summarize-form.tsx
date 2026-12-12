"use client";

import { useState } from "react";
import { MAX_TEXTS } from "@/lib/constants";

export function SummarizeForm() {
  const [ids, setIds] = useState([0]);
  const [nextId, setNextId] = useState(1);

  function addText() {
    setIds([...ids, nextId]);
    setNextId(nextId + 1);
  }

  function removeText(idToRemove: number) {
    setIds(ids.filter((id) => id !== idToRemove));
  }

  return (
    <form className="flex flex-col gap-4">
      {ids.map((id, index) => (
        <div key={id} className="flex flex-col gap-2">
          <label htmlFor={`text-${id}`}>Text {index + 1}</label>
          <textarea id={`text-${id}`} name="texts" rows={6} />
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
    </form>
  );
}