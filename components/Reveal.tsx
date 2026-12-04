"use client";

import { useEffect, useRef, type ElementType, type ReactNode, type Ref } from "react";

type RevealProps = {
  as?: ElementType;
  className?: string;
  id?: string;
  children: ReactNode;
};

/** Появление блока после гидратации, чтобы класс не расходился с HTML сервера. */
export function Reveal({ as: Tag = "div", className, id, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !node.classList.contains("reveal")) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let revealObserver: IntersectionObserver | undefined;
    if (!reduce) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-in");
            revealObserver?.unobserve(entry.target);
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      revealObserver.observe(node);
    }

    if (id !== "portfolio") return () => revealObserver?.disconnect();

    let timer = 0;
    const settle = () => {
      if (document.documentElement.dataset.layout === "fluid") {
        window.clearTimeout(timer);
        timer = 0;
        return;
      }
      if (node.classList.contains("is-settled")) return;
      const rect = node.getBoundingClientRect();
      const viewH = window.innerHeight || 1;
      const visible = Math.min(rect.bottom, viewH) - Math.max(rect.top, 0);
      const need = Math.min(viewH * 0.25, Math.max(rect.height, 1) * 0.35);
      if (visible >= need && visible > 48) {
        if (!timer) {
          timer = window.setTimeout(() => {
            timer = 0;
            node.classList.add("is-settled");
          }, reduce ? 0 : 500);
        }
      } else if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
    };

    const dwellObserver = new IntersectionObserver(settle, {
      threshold: [0, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1],
    });
    dwellObserver.observe(node);
    window.addEventListener("resize", settle);
    window.addEventListener("scroll", settle, { passive: true });
    settle();

    return () => {
      revealObserver?.disconnect();
      dwellObserver.disconnect();
      window.removeEventListener("resize", settle);
      window.removeEventListener("scroll", settle);
      window.clearTimeout(timer);
    };
  }, [id]);

  return (
    <Tag ref={ref as Ref<HTMLElement>} id={id} className={className}>
      {children}
    </Tag>
  );
}
