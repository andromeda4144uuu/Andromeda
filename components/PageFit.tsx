"use client";

import { useLayoutEffect, type ReactNode } from "react";
import {
  ARTBOARD_WIDTH,
  CONTENT_INSET,
  applyArtboardFit,
  isBrowserZoom,
  rememberFit,
  type FitBase,
} from "@/lib/artboard-fit";

const ARTBOARD = ARTBOARD_WIDTH;

export function PageFit({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    const base: FitBase = { inner: 0, outer: 0, height: 0 };

    const fit = () => {
      applyArtboardFit(ARTBOARD, CONTENT_INSET);
      rememberFit(base);
    };

    const onResize = () => {
      if (isBrowserZoom(base)) return;
      fit();
    };

    fit();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="page-fit">
      <div className="page-scale" suppressHydrationWarning>
        {children}
      </div>
    </div>
  );
}
