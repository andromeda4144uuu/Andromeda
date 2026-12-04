"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const MIN_VISIBLE_MS = 560;
const EXIT_MS = 280;
const COUNT_STEP_MS = 32;

function scrollToTop() {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
}

/** Начало страницы, либо блок из адреса, если переход был по ссылке с якорем. */
function placeScroll() {
  const hash = window.location.hash.slice(1);
  if (hash && hash !== "hero") {
    const target = document.getElementById(decodeURIComponent(hash));
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo(0, Math.max(0, top));
      return;
    }
  }
  scrollToTop();
}

function pageImageUrls() {
  const root = document.querySelector(".page-loader-content");
  if (!root) return [];
  const urls = new Set<string>();
  root.querySelectorAll("img").forEach((img) => {
    if (img.classList.contains("protected-photo__shield")) return;
    const src = img.currentSrc || img.src;
    if (!src || src.startsWith("data:")) return;
    urls.add(src);
  });
  return [...urls];
}

export function PageLoader({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const originPath = useRef(pathname);
  const runId = useRef(0);
  const startedAt = useRef(0);
  const loaderRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLParagraphElement>(null);
  const shownRef = useRef(0);
  const targetRef = useRef(0);
  const finishRef = useRef(false);
  const leaveStarted = useRef(false);
  const leaveTimers = useRef<number[]>([]);

  const clearLeave = () => {
    for (const timer of leaveTimers.current) window.clearTimeout(timer);
    leaveTimers.current = [];
  };

  const resetCount = () => {
    shownRef.current = 0;
    targetRef.current = 0;
    finishRef.current = false;
    leaveStarted.current = false;
    clearLeave();
    if (percentRef.current) percentRef.current.textContent = "0%";
  };

  const beginLeave = () => {
    if (leaveStarted.current) return;
    leaveStarted.current = true;
    const hold = window.setTimeout(() => {
      setLeaving(true);
      const exit = window.setTimeout(() => {
        setVisible(false);
        setLeaving(false);
      }, EXIT_MS);
      leaveTimers.current.push(exit);
    }, 160);
    leaveTimers.current.push(hold);
  };

  useLayoutEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    placeScroll();
    const frame = requestAnimationFrame(placeScroll);
    const timer = window.setTimeout(placeScroll, 0);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  useEffect(() => {
    if (visible) return;
    placeScroll();
  }, [pathname, visible]);

  useEffect(() => {
    const images = loaderRef.current?.querySelectorAll("img");
    if (!images) return;
    for (const image of images) {
      if (image.decode) image.decode().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const arm = (fromPath: string) => {
      originPath.current = fromPath;
      startedAt.current = performance.now();
      runId.current += 1;
      resetCount();
      scrollToTop();
      const loader = loaderRef.current;
      if (loader) {
        loader.classList.add("is-active");
        loader.classList.remove("is-leaving");
      }
      setLeaving(false);
      setVisible(true);
    };

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target as Element | null;
      if (target?.closest(".admin-edit, .admin-photo, .admin-editor, .admin-file, .admin-bar, .admin-add")) return;
      const anchor = target?.closest("a");
      if (!anchor || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      arm(window.location.pathname);
    };

    const onPop = () => arm("");

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const giveUp = window.setTimeout(() => {
      setLeaving(false);
      setVisible(false);
    }, 8000);
    const samePage = window.setTimeout(() => {
      if (window.location.pathname === originPath.current) {
        setLeaving(false);
        setVisible(false);
      }
    }, 1200);
    return () => {
      window.clearTimeout(giveUp);
      window.clearTimeout(samePage);
    };
  }, [visible, pathname]);

  useEffect(() => {
    if (!visible || leaving) return;
    if (pathname === originPath.current) return;

    const id = runId.current;
    let cancelled = false;
    let finished = false;
    const pending = new Set<string>();
    const done = new Set<string>();
    let quietTimer = 0;

    const report = () => {
      if (pending.size === 0) return;
      const value = Math.min(99, Math.round((done.size / pending.size) * 100));
      if (value > targetRef.current) targetRef.current = value;
    };

    const close = () => {
      if (finished || runId.current !== id) return;
      finished = true;
      const wait = Math.max(0, MIN_VISIBLE_MS - (performance.now() - startedAt.current));
      window.setTimeout(() => {
        if (runId.current !== id) return;
        targetRef.current = 100;
        finishRef.current = true;
        if (shownRef.current >= 100) beginLeave();
      }, wait);
    };

    const maybeFinish = () => {
      if (finished || cancelled) return;
      if (pending.size === 0 || done.size < pending.size) return;
      window.clearTimeout(quietTimer);
      quietTimer = window.setTimeout(() => {
        if (finished || cancelled || done.size < pending.size) return;
        close();
      }, 160);
    };

    const watch = (src: string) => {
      if (pending.has(src)) return;
      pending.add(src);
      report();
      const image = new Image();
      const finishOne = () => {
        if (done.has(src)) return;
        done.add(src);
        report();
        maybeFinish();
      };
      image.onload = finishOne;
      image.onerror = finishOne;
      image.src = src;
      if (image.complete) finishOne();
    };

    const scan = () => {
      if (cancelled) return;
      for (const src of pageImageUrls()) watch(src);
    };

    const root = document.querySelector(".page-loader-content");
    const observer = new MutationObserver(scan);
    if (root) {
      observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["src"] });
    }
    scan();

    const kick = window.setInterval(scan, 90);
    const emptyTimer = window.setTimeout(() => {
      if (!cancelled && pending.size === 0) close();
    }, 700);
    const safety = window.setTimeout(close, 12000);

    return () => {
      cancelled = true;
      observer.disconnect();
      window.clearInterval(kick);
      window.clearTimeout(quietTimer);
      window.clearTimeout(emptyTimer);
      window.clearTimeout(safety);
    };
  }, [pathname, visible, leaving]);

  useEffect(() => {
    if (!visible) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (now - last >= COUNT_STEP_MS && shownRef.current < targetRef.current) {
        last = now;
        const next = shownRef.current + 1;
        shownRef.current = next;
        if (percentRef.current) percentRef.current.textContent = `${next}%`;
        if (next === 100 && finishRef.current) beginLeave();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible]);

  return (
    <>
      <div className="page-loader-content">{children}</div>
      <div
        ref={loaderRef}
        className={`page-loader${visible ? " is-active" : ""}${leaving ? " is-leaving" : ""}`}
        role="status"
        aria-live="polite"
        aria-hidden={visible ? undefined : true}
      >
        <img className="page-loader__bg" src="/loader/background.webp" alt="" decoding="async" fetchPriority="high" />
        <div className="page-loader__mark">
          <div className="page-loader__wheel" aria-hidden>
            <img className="page-loader__piece page-loader__piece--light" src="/loader/wheel-light.webp" alt="" decoding="async" fetchPriority="high" />
            <img className="page-loader__piece page-loader__piece--dark" src="/loader/wheel-dark.webp" alt="" decoding="async" fetchPriority="high" />
          </div>
          <p ref={percentRef} className="page-loader__percent">
            0%
          </p>
        </div>
      </div>
    </>
  );
}
