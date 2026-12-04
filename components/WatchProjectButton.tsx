"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EditableText } from "@/components/EditableText";
import { PhotoControls } from "@/components/PhotoControls";
import { displayedSrc, protectedSrc } from "@/components/ProtectedImage";
import { useSite } from "@/components/site-context";
import { siteButtonOutlineClass } from "@/lib/site-buttons";

const warmed = new Map<string, HTMLImageElement>();
const POPUP_LIFT = 200;

export type PopupPhoto = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  animated?: boolean;
};

export type PopupCaptionPart = string | { bold: string };

export type PopupBoard = {
  photos: readonly PopupPhoto[];
  caption?: readonly PopupCaptionPart[];
  captionGap?: number;
};

export type PopupSlide = PopupPhoto | readonly PopupPhoto[] | PopupBoard;

function slidePhotos(slide: PopupSlide): readonly PopupPhoto[] {
  if (Array.isArray(slide)) return [...slide];
  if ("photos" in slide) return (slide as PopupBoard).photos;
  return [slide as PopupPhoto];
}

function flattenSlides(slides: readonly PopupSlide[]): PopupPhoto[] {
  return slides.flatMap((slide) => [...slidePhotos(slide)]);
}

function frameEager(photo: PopupPhoto, index: number) {
  return index < 2 || photo.animated === true || photo.src.endsWith(".gif");
}

function warmImages(images: readonly PopupSlide[], resolve: (src: string) => string) {
  flattenSlides(images).forEach((photo, index) => {
    if (!frameEager(photo, index)) return;
    const src = displayedSrc(resolve(photo.src));
    const existing = warmed.get(src);
    if (existing) {
      existing.fetchPriority = "high";
      return;
    }
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = "high";
    img.src = src;
    warmed.set(src, img);
  });
}

function photoKey(src: string) {
  return `photo:${src}`;
}

function captionId(src: string, index: number) {
  const clean = src.replace(/[^a-z0-9]+/gi, ".").replace(/^\.+|\.+$/g, "").slice(0, 70);
  return `cap.${clean}.${index}`;
}

function PopupImage({
  photo,
  inRow = false,
  flush = false,
  eager = false,
}: {
  photo: PopupPhoto;
  inRow?: boolean;
  flush?: boolean;
  eager?: boolean;
}) {
  const shown = useSite().imageSrc(photoKey(photo.src), photo.src);
  const style: { flexGrow?: number; marginBottom?: 0 } = {};
  if (inRow && photo.width) style.flexGrow = photo.height ? photo.width / photo.height : photo.width;
  if (flush) style.marginBottom = 0;
  return (
    <span className="pb-popup-photo protected-photo" style={style.flexGrow || flush ? style : undefined}>
      <img
        className="protected-photo__view"
        src={displayedSrc(shown)}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "low"}
        decoding="async"
        draggable={false}
      />
      <img
        className="protected-photo__shield"
        src={protectedSrc(shown)}
        alt=""
        aria-hidden
        draggable
        decoding="async"
        loading={eager ? "eager" : "lazy"}
        fetchPriority="low"
      />
      <PhotoControls editKey={photoKey(photo.src)} hasPhoto />
    </span>
  );
}

function PopupCaptionText({
  parts,
  gap,
  src,
}: {
  parts: readonly PopupCaptionPart[];
  gap?: number;
  src: string;
}) {
  return (
    <p className="pb-popup-caption" style={gap ? { marginTop: gap } : undefined}>
      {parts.map((part, index) =>
        typeof part === "string" ? (
          <EditableText key={index} id={captionId(src, index)} fallback={part} />
        ) : (
          <b key={index}>
            <EditableText id={captionId(src, index)} fallback={part.bold} />
          </b>
        ),
      )}
    </p>
  );
}

function popupRowClass(rowGap: number) {
  return rowGap === 0 ? "pb-popup-row pb-popup-row-flush" : "pb-popup-row";
}

function PopupPhotos({
  photos,
  rowGap,
  startIndex,
}: {
  photos: readonly PopupPhoto[];
  rowGap: number;
  startIndex: number;
}) {
  if (photos.length === 1) {
    return <PopupImage photo={photos[0]} eager={frameEager(photos[0], startIndex)} />;
  }
  return (
    <div className={popupRowClass(rowGap)}>
      {photos.map((photo, index) => (
        <PopupImage key={photo.src} photo={photo} inRow eager={frameEager(photo, startIndex + index)} />
      ))}
    </div>
  );
}

export function WatchProjectButton({
  images,
  photoGap = 0,
  rowGap = 5,
  board = false,
  textId = "project.watch",
}: {
  images: readonly PopupSlide[];
  photoGap?: number;
  rowGap?: number;
  board?: boolean;
  textId?: string;
}) {
  const site = useSite();
  const resolve = (src: string) => site.imageSrc(photoKey(src), src);
  const [mounted, setMounted] = useState(false);
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const [canScroll, setCanScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const scrollFrame = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (phase === "closed") return;
    const html = document.documentElement;
    const previousBody = document.body.style.overflow;
    const previousHtml = html.style.overflow;
    document.body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousBody;
      html.style.overflow = previousHtml;
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "closing") return;
    const timer = window.setTimeout(() => setPhase("closed"), 520);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (scrollFrame.current !== null) cancelAnimationFrame(scrollFrame.current);
    };
  }, []);

  useEffect(() => {
    if (phase !== "open") return;
    const scroller = scrollRef.current;
    if (!scroller) return;

    const update = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      setCanScroll(max - scroller.scrollTop > 24);
    };

    update();
    scroller.addEventListener("scroll", update, { passive: true });
    const imagesInPopup = scroller.querySelectorAll("img");
    for (const image of imagesInPopup) image.addEventListener("load", update);
    return () => {
      scroller.removeEventListener("scroll", update);
      for (const image of imagesInPopup) image.removeEventListener("load", update);
    };
  }, [phase, images]);

  const stopAutoScroll = () => {
    if (scrollFrame.current === null) return;
    cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = null;
  };

  const close = () => {
    stopAutoScroll();
    if (popupRef.current) popupRef.current.style.opacity = "";
    setPhase((current) => {
      if (current !== "open") return current;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      return reduce ? "closed" : "closing";
    });
  };

  const scrollToEnd = () => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    stopAutoScroll();
    const start = scroller.scrollTop;
    const max = scroller.scrollHeight - scroller.clientHeight;
    const distance = max - start;
    if (distance < 4) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 320 : Math.round(Math.min(1100, Math.max(420, 260 + distance / 16)));
    const started = performance.now();
    const frame = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      scroller.scrollTop = start + distance * eased;
      if (progress < 1) scrollFrame.current = requestAnimationFrame(frame);
      else scrollFrame.current = null;
    };
    scrollFrame.current = requestAnimationFrame(frame);
  };

  let ordinal = 0;
  return (
    <>
      <button
        type="button"
        className={`${siteButtonOutlineClass} pb-watch`}
        onClick={() => {
          warmImages(images, resolve);
          setPhase("open");
        }}
      >
        <EditableText id={textId} fallback="Смотреть проект" hanging={false} />
      </button>
      {mounted && phase !== "closed"
        ? createPortal(
            <div ref={popupRef} className={`pb-popup${phase === "closing" ? " is-closing" : ""}`}>
              <div className="pb-popup-scrim" onClick={close} />
              <div
                ref={scrollRef}
                className="pb-popup-scroll"
                onClick={close}
                onWheel={stopAutoScroll}
                onTouchStart={stopAutoScroll}
              >
                <div
                  className={`pb-popup-stack${photoGap > 0 ? " pb-popup-stack-spaced" : ""}${board ? " pb-popup-stack-board" : ""}`}
                  style={photoGap > 0 ? { gap: photoGap } : undefined}
                  onClick={(event) => event.stopPropagation()}
                >
                  {images.map((slide) => {
                    const photos = slidePhotos(slide);
                    const startIndex = ordinal;
                    ordinal += photos.length;
                    if (!Array.isArray(slide) && "photos" in slide) {
                      return (
                        <div className="pb-popup-block" key={photos.map((photo) => photo.src).join("|")}>
                          <PopupPhotos photos={photos} rowGap={rowGap} startIndex={startIndex} />
                          {slide.caption ? (
                            <PopupCaptionText parts={slide.caption} gap={slide.captionGap} src={photos[0]?.src ?? textId} />
                          ) : null}
                        </div>
                      );
                    }
                    if (photos.length === 1) {
                      return (
                        <PopupImage
                          key={photos[0].src}
                          photo={photos[0]}
                          flush={photoGap > 0}
                          eager={frameEager(photos[0], startIndex)}
                        />
                      );
                    }
                    return (
                      <div className={popupRowClass(rowGap)} key={photos.map((photo) => photo.src).join("|")}>
                        {photos.map((photo, index) => (
                          <PopupImage key={photo.src} photo={photo} inRow eager={frameEager(photo, startIndex + index)} />
                        ))}
                      </div>
                    );
                  })}
                </div>
                <div className="pb-popup-tail" style={{ height: POPUP_LIFT }} aria-hidden />
              </div>
              <button
                type="button"
                className="pb-popup-close"
                aria-label="Закрыть"
                onClick={(event) => {
                  event.stopPropagation();
                  close();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M4.25 4.25 11.75 11.75M11.75 4.25 4.25 11.75"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="pb-popup-next"
                hidden={!canScroll || phase !== "open"}
                aria-label="Листать до конца"
                onClick={(event) => {
                  event.stopPropagation();
                  scrollToEnd();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M3.5 6.25 8 10.75 12.5 6.25"
                    stroke="currentColor"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
