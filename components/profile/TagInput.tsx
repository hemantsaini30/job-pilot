"use client";

import { useId, useState, type KeyboardEvent } from "react";

import {
  CONTROL_CLASS,
  LABEL_CLASS,
  TONE_CLASS,
} from "@/components/profile/field-styles";

type Props = {
  label: string;
  name: string;
  placeholder: string;
  initialTags: string[];
};

export function TagInput({ label, name, placeholder, initialTags }: Props) {
  const inputId = useId();
  const [tags, setTags] = useState(initialTags);
  const [draft, setDraft] = useState("");

  function addTag(): void {
    const tag = draft.trim();
    if (!tag) return;
    const exists = tags.some((item) => item.toLowerCase() === tag.toLowerCase());
    if (!exists) setTags([...tags, tag]);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    // Enter adds the tag instead of submitting the whole form
    event.preventDefault();
    addTag();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className={LABEL_CLASS}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={draft}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          className={`${CONTROL_CLASS} ${TONE_CLASS.raised} h-[42px] px-4`}
        />
        <button
          type="button"
          onClick={addTag}
          className="h-[42px] cursor-pointer rounded-md bg-surface-neutral px-4 text-sm font-medium text-text-dark hover:bg-border-light"
        >
          Add
        </button>
      </div>
      {tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li
              key={tag}
              className="flex h-[34px] max-w-full items-center gap-1.5 rounded-md border border-border bg-background px-3 text-sm font-medium text-text-primary"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => setTags(tags.filter((item) => item !== tag))}
                className="cursor-pointer text-text-secondary hover:text-error"
              >
                ×
              </button>
              <input type="hidden" name={name} value={tag} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
