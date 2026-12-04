"use client";

import { useRef, useState } from "react";
import { useSite } from "@/components/site-context";

export function PhotoControls({ editKey, hasPhoto }: { editKey: string; hasPhoto: boolean }) {
  const site = useSite();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (!site.isAdmin) return null;

  return (
    <label
      className="admin-photo"
      onMouseDown={(event) => event.stopPropagation()}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!busy) input.current?.click();
      }}
    >
      {busy ? <span className="admin-photo__ring" aria-hidden /> : null}
      <span>{hasPhoto ? "заменить" : "добавить"}</span>
      <input
        ref={input}
        className="admin-file"
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        disabled={busy}
        onClick={(event) => event.stopPropagation()}
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setBusy(true);
          setError("");
          void site.upload(editKey, file).then((problem) => {
            setError(problem ?? "");
            setBusy(false);
          });
        }}
      />
      {error ? <span className="admin-note admin-note--photo">{error}</span> : null}
    </label>
  );
}
