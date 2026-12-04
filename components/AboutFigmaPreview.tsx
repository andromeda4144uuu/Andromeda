"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "loading" | "ready" | "blocked";

const REVEAL_TIMEOUT_MS = 8000;

type AboutFigmaPreviewProps = {
  src: string;
  title: string;
};

/**
 * Figma embed in the About design slot. Until ready, shows the same
 * page-transition wheel on a solid black rounded frame (ref-loading-*).
 */
export function AboutFigmaPreview({ src, title }: AboutFigmaPreviewProps) {
  const [phase, setPhase] = useState<Phase>("loading");
  const blockedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const revealIfAllowed = () => {
      if (cancelled || blockedRef.current) return;
      setPhase("ready");
    };

    const timer = window.setTimeout(revealIfAllowed, REVEAL_TIMEOUT_MS);

    void (async () => {
      try {
        const res = await fetch("/api/about/figma-probe", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) return;
        const data = (await res.json()) as { status?: number; ok?: boolean };
        const status = data.status ?? 0;
        if (status === 403 || status === 401 || status === 404 || (status >= 400 && status < 600)) {
          blockedRef.current = true;
          setPhase("blocked");
          window.clearTimeout(timer);
        }
      } catch {
        /* probe inconclusive — fall through to load/timeout */
      }
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="about-figma-slot" data-figma-phase={phase}>
      <iframe
        className={`about-figma-frame${phase === "ready" ? " is-ready" : ""}`}
        src={src}
        title={title}
        allowFullScreen
        loading="eager"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => {
          if (blockedRef.current) return;
          setPhase("ready");
        }}
        onError={() => {
          blockedRef.current = true;
          setPhase("blocked");
        }}
      />

      {phase !== "ready" ? (
        <div className="about-figma-placeholder" role="status" aria-live="polite" aria-label="Загрузка макета">
          {/* Same wheel as PageLoader page-transition (no %). */}
          <div className="about-figma-wheel page-loader__wheel" aria-hidden>
            <img
              className="page-loader__piece page-loader__piece--light"
              src="/loader/wheel-light.webp"
              alt=""
              decoding="async"
              fetchPriority="low"
            />
            <img
              className="page-loader__piece page-loader__piece--dark"
              src="/loader/wheel-dark.webp"
              alt=""
              decoding="async"
              fetchPriority="low"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
