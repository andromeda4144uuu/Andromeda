"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useSite } from "@/components/site-context";
import { fixHanging } from "@/lib/typography";

type EditableTextProps = {
  id: string;
  fallback: string;
  as?: "span" | "p" | "h1" | "h2" | "h3";
  className?: string;
  /** Russian hanging prepositions via NBSP. Default on for body copy; off for nav, CTAs, short labels. */
  hanging?: boolean;
  children?: ReactNode;
};

export function EditableText({
  id,
  fallback,
  as: Tag = "span",
  className,
  hanging = true,
  children,
}: EditableTextProps) {
  const site = useSite();
  const value = site.text(id, fallback);
  const shown = hanging ? fixHanging(value) : value;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  const skipSave = useRef(false);

  const start = (event: { preventDefault: () => void; stopPropagation: () => void }) => {
    event.preventDefault();
    event.stopPropagation();
    setDraft(value);
    setError("");
    setEditing(true);
  };

  const save = async () => {
    const problem = await site.setText(id, draft);
    if (problem) {
      setError(problem);
      return;
    }
    setEditing(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      skipSave.current = true;
      setEditing(false);
    }
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      void save();
    }
  };

  if (!site.isAdmin) {
    return <Tag className={className}>{children ?? shown}</Tag>;
  }

  return (
    <Tag className={["admin-host", className].filter(Boolean).join(" ")}>
      {editing ? (
        <textarea
          className="admin-editor"
          value={draft}
          autoFocus
          rows={Math.min(8, Math.max(2, draft.split("\n").length))}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onClick={(event) => event.stopPropagation()}
          onMouseDown={(event) => event.stopPropagation()}
          onBlur={() => {
            if (skipSave.current) {
              skipSave.current = false;
              return;
            }
            void save();
          }}
        />
      ) : (
        (children ?? shown)
      )}
      {editing ? (
        <span role="button" tabIndex={0} className="admin-edit" onMouseDown={(event) => event.preventDefault()} onClick={(event) => { event.preventDefault(); event.stopPropagation(); void save(); }}>
          готово
        </span>
      ) : (
        <span role="button" tabIndex={0} className="admin-edit" onMouseDown={(event) => event.stopPropagation()} onClick={start} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") start(event); }}>
          править
        </span>
      )}
      {error ? <span className="admin-note">{error}</span> : null}
    </Tag>
  );
}
