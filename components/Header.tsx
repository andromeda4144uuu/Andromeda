"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { EditableText } from "@/components/EditableText";
import { ProtectedImage } from "@/components/ProtectedImage";
import { useSite } from "@/components/site-context";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { applyArtboardFit, FLUID_BREAKPOINT, isBrowserZoom, rememberFit, type FitBase } from "@/lib/artboard-fit";
import { briefUrl, contactEmail, mailtoAddress } from "@/lib/content";
import { portfolioCategories } from "@/lib/portfolio-categories";

const navItems = [
  { id: "nav.who", label: "Обо мне", href: "/#who" },
  { id: "nav.portfolio", label: "Портфолио", href: "/#portfolio", hasChevron: true },
  { id: "nav.software", label: "Software", href: "/#software" },
  { id: "nav.socials", label: "Соцсети", href: "/#footer" },
  { id: "nav.about", label: "О сайте", href: "/about" },
] as const;

const portfolioMenu = portfolioCategories.map((category) => ({
  label: category.label,
  href: `/portfolio/${category.slug}`,
}));

function Chevron() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden
      className="nav-chevron opacity-80"
    >
      <path
        d="M3 4.5L6 7.5L9 4.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function sharpScrollTo(id: string) {
  const start = window.scrollY;
  const target =
    id === "hero"
      ? 0
      : Math.max(
          0,
          (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + start - 88,
        );
  const distance = target - start;
  if (Math.abs(distance) < 2) return;

  const duration = Math.min(420, Math.max(240, Math.abs(distance) * 0.18));
  const started = performance.now();
  const ease = (t: number) => 1 - (1 - t) ** 4;

  const frame = (now: number) => {
    const progress = Math.min(1, (now - started) / duration);
    window.scrollTo(0, start + distance * ease(progress));
    if (progress < 1) requestAnimationFrame(frame);
  };

  requestAnimationFrame(frame);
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

function ContactCopyButton() {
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
        className="header-button header-button--ghost inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-white/90 bg-transparent px-[21px] font-light text-white transition-colors sm:px-[25px]"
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
        <span className={`header-contact-roll${emailOn ? " is-email" : ""}`}>
          <span className="header-contact-roll__track">
            <span className="header-contact-long">
              <span className="header-contact-full">
                <EditableText id="cta.contact" fallback="Связаться напрямую" hanging={false} />
              </span>
              <span className="header-contact-brief">
                <EditableText id="cta.contactShort" fallback="Связаться" hanging={false} />
              </span>
            </span>
            <span className="header-contact-mail">{contactEmail}</span>
          </span>
        </span>
        <span className="header-contact-short">
          <EditableText id="cta.contactShort" fallback="Связаться" hanging={false} />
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

function onAnchorClick(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
  const hashIndex = href.indexOf("#");
  if (hashIndex === -1) return;
  if (window.location.pathname !== "/") return;
  const id = href.slice(hashIndex + 1);
  if (!document.getElementById(id) && id !== "hero") return;
  event.preventDefault();
  sharpScrollTo(id);
  history.pushState(null, "", `#${id}`);
}

export function Header() {
  const email = mailtoAddress(useSite().text("contact.email", contactEmail));
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [menuDismissed, setMenuDismissed] = useState(false);
  const [fitted, setFitted] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const scaleWrapRef = useRef<HTMLDivElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const navOpenRef = useRef(false);
  navOpenRef.current = navOpen;

  const closeMenu = () => {
    setMenuOpen(false);
    setMenuDismissed(true);
  };

  useLayoutEffect(() => {
    const header = headerRef.current;
    const wrap = scaleWrapRef.current;
    const artboard = artboardRef.current;
    if (!header || !wrap || !artboard) return;

    const base: FitBase = { inner: 0, outer: 0, height: 0 };

    const fit = () => {
      const root = document.documentElement;
      if (root.dataset.scale !== "transform") {
        const probe = document.createElement("div");
        probe.style.cssText = "position:absolute;width:100px;height:10px;zoom:2";
        root.appendChild(probe);
        if (probe.getBoundingClientRect().width < 150) root.dataset.scale = "transform";
        probe.remove();
      }

      const node = document.querySelector<HTMLElement>("[data-artboard-width]");
      const artboardWidth = Number(node?.dataset.artboardWidth ?? 1440);
      const contentInset = Number(node?.dataset.contentInset ?? 60);
      applyArtboardFit(artboardWidth, contentInset);
      if (document.documentElement.dataset.layout !== "fluid") setNavOpen(false);
      setFitted(true);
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

  useEffect(() => {
    let last = window.scrollY;
    let down = 0;

    const onScroll = () => {
      const y = window.scrollY;
      const scale =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--page-scale")) || 1;
      const heroEl = document.getElementById("hero");
      const hero = heroEl ? heroEl.getBoundingClientRect().height : 1399 * scale;
      const delta = y - last;

      setScrolled(y > 8);

      if (navOpenRef.current) {
        down = 0;
        setReveal(true);
        setHidden(false);
      } else if (y < hero * 0.92) {
        down = 0;
        setReveal(true);
        setHidden(false);
      } else if (delta > 1) {
        down += delta;
        if (down > 180) {
          setReveal(false);
          setHidden(true);
        }
      } else if (delta < -1) {
        down = 0;
        setReveal(true);
        setHidden(false);
      }

      last = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("nav-lock", navOpen);
    if (!navOpen) return () => document.documentElement.classList.remove("nav-lock");
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setNavOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("nav-lock");
      window.removeEventListener("keydown", onKey);
    };
  }, [navOpen]);

  return (
    <header
      ref={headerRef}
      className={`hero-header${scrolled ? " is-scrolled" : ""}${hidden ? " is-hidden" : ""}${reveal ? " is-reveal" : ""}${fitted ? " is-fitted" : ""}${navOpen ? " is-menu" : ""}`}
    >
      {navOpen ? (
        <button
          type="button"
          className="header-menu-backdrop"
          aria-label="Закрыть меню"
          onClick={() => setNavOpen(false)}
        />
      ) : null}
      <div className="header-scale" ref={scaleWrapRef} suppressHydrationWarning>
      <div className="header-artboard" ref={artboardRef}>
      <div className="header-bar">
        <div className="header-cluster">
          <Link
            href="/#hero"
            className="header-logo"
            aria-label="На первый экран"
            onClick={(event) => onAnchorClick(event, "#hero")}
          >
            <ProtectedImage
              src="/logo-mark.png"
              alt=""
              width={138}
              height={138}
              priority
              editable={false}
              className="header-logo__mark"
            />
          </Link>
          <button
            type="button"
            className="header-menu"
            aria-label={navOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={navOpen}
            onClick={() => {
              setNavOpen((open) => !open);
              setMenuOpen(false);
            }}
          >
            <span />
            <span />
            <span />
          </button>
          <nav className="hero-nav hidden items-center font-body text-[15px] text-white/85 md:flex" aria-label="Основная навигация">
            {navItems.map((item) =>
              "hasChevron" in item && item.hasChevron ? (
                <div
                  key={item.id}
                  className={`nav-portfolio${menuOpen ? " is-open" : ""}`}
                  onMouseEnter={() => {
                    if (window.matchMedia(`(max-width: ${FLUID_BREAKPOINT}px)`).matches) return;
                    if (!menuDismissed) setMenuOpen(true);
                  }}
                  onMouseLeave={() => {
                    if (window.matchMedia(`(max-width: ${FLUID_BREAKPOINT}px)`).matches) return;
                    setMenuOpen(false);
                    setMenuDismissed(false);
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Link
                      href={item.href}
                      className="whitespace-nowrap"
                      onClick={(event) => {
                        setNavOpen(false);
                        onAnchorClick(event, item.href);
                      }}
                    >
                      <EditableText id={item.id} fallback={item.label} hanging={false} />
                    </Link>
                    <button
                      type="button"
                      className="nav-chevron-btn"
                      aria-label={menuOpen ? "Свернуть список портфолио" : "Открыть список портфолио"}
                      aria-expanded={menuOpen}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (window.matchMedia(`(max-width: ${FLUID_BREAKPOINT}px)`).matches) {
                          setMenuOpen((open) => !open);
                          return;
                        }
                        setMenuDismissed(menuOpen);
                        setMenuOpen(!menuOpen);
                      }}
                    >
                      <Chevron />
                    </button>
                  </span>
                  <div className="nav-portfolio__menu" role="menu">
                    {portfolioMenu.map((entry) => (
                      <Link
                        key={entry.href}
                        href={entry.href}
                        role="menuitem"
                        onClick={() => {
                          closeMenu();
                          setNavOpen(false);
                        }}
                      >
                        <EditableText id={`nav.cat.${entry.href.split("/").pop()}`} fallback={entry.label} hanging={false} />
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap"
                  onClick={(event) => {
                    setNavOpen(false);
                    onAnchorClick(event, item.href);
                  }}
                >
                  <EditableText id={item.id} fallback={item.label} hanging={false} />
                </Link>
              ),
            )}
            <a className="header-menu-mail" href={`mailto:${email}`} onClick={() => setNavOpen(false)}>
              <EditableText id="cta.contact" fallback="Связаться напрямую" hanging={false} />
            </a>
          </nav>
        </div>

        <div className="header-actions">
          <Link
            href={briefUrl}
            className="header-button header-button--fill inline-flex h-10 items-center justify-center rounded-lg bg-[#2A32B2] px-[21px] font-light text-white transition-colors sm:px-[25px]"
            onClick={(event) => onAnchorClick(event, briefUrl)}
          >
            <EditableText id="cta.brief" fallback="Заполнить бриф" hanging={false} />
          </Link>
          <ContactCopyButton />
        </div>
      </div>
      </div>
      </div>
    </header>
  );
}
