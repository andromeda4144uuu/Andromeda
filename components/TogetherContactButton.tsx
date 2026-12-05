"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EditableText } from "@/components/EditableText";
import { FLUID_BREAKPOINT } from "@/lib/artboard-fit";
import { contactEmail } from "@/lib/content";

function legacyCopy(value: string) {
  try {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function copyText(value: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(value).then(
      () => true,
      () => legacyCopy(value),
    );
  }
  return Promise.resolve(legacyCopy(value));
}

/** Same roll, copy, and centered card as the header button. The header itself is unchanged. */
export function TogetherContactButton() {
  const [emailOn, setEmailOn] = useState(false);
  const [card, setCard] = useState<"in" | "out" | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      for (const timer of timers.current) window.clearTimeout(timer);
    };
  }, []);

  const desktop = () => window.matchMedia(`(min-width: ${FLUID_BREAKPOINT + 1}px)`).matches;

  const showCard = () => {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
    setCard("in");
    timers.current.push(window.setTimeout(() => setCard("out"), 2200));
    timers.current.push(window.setTimeout(() => setCard(null), 2680));
  };

  return (
    <>
      <button
        type="button"
        className="together-button together-button--ghost"
        onMouseEnter={() => {
          if (desktop()) setEmailOn(true);
        }}
        onMouseLeave={() => {
          if (desktop()) setEmailOn(false);
        }}
        onClick={() => {
          if (!desktop()) setEmailOn(true);
          void copyText(contactEmail).then((ok) => {
            if (ok) showCard();
          });
        }}
      >
        <span className={`together-contact-roll${emailOn ? " is-email" : ""}`}>
          <span className="together-contact-roll__track">
            <span className="together-contact-long">
              <EditableText id="cta.contact" fallback="Связаться напрямую" hanging={false} />
            </span>
            <span className="together-contact-mail">{contactEmail}</span>
          </span>
        </span>
      </button>
      {card
        ? createPortal(
            <div className={`contact-copied is-${card}`} role="status" aria-live="polite">
              {`Почта ${contactEmail} скопирована в буфер обмена`}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
