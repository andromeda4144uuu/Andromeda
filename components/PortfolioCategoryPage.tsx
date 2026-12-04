"use client";

import type { ReactNode } from "react";
import { useRef, useState } from "react";
import Image from "next/image";
import { EditableText } from "@/components/EditableText";
import { PhotoControls } from "@/components/PhotoControls";
import { ProtectedImage } from "@/components/ProtectedImage";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { PhotobooksScale } from "@/components/PhotobooksScale";
import { useSite } from "@/components/site-context";
import { MailtoLink, SocialLinks } from "@/components/site-bits";
import { PopupStudio } from "@/components/PortfolioAdmin";
import { WatchProjectButton, type PopupSlide } from "@/components/WatchProjectButton";
import { ARTBOARD_WIDTH, CONTENT_INSET } from "@/lib/artboard-fit";
import { siteButtonOutlineClass, siteButtonPrimaryClass } from "@/lib/site-buttons";

const BODY_A =
  "Lorem ipsum dolor sit amet, consectetuer\nadipiscing elit. Aenean commodo ligula eget\ndolor. Aenean massa. Cum sociis natoque\npenatibus et magnis dis parturient montes,\nnascetur ridiculus mus. Donec quam felis,\nultricies nec, pellentesque eu, pretium quis, sem.\nNulla consequat massa quis enim. Donec pede";
const DEFAULT_LEAD =
  "Новый особый формат альбома с фотографиями, который\nне только показывает, но и рассказывает историю. Формат\nпозволяет экспериментировать с версткой, текстурами\nи типографикой.";

const projects = [
  { id: "lorem-ipsum-1" },
  { id: "lorem-ipsum-2" },
  { id: "lorem-ipsum-3" },
  { id: "lorem-ipsum-4" },
] as const;

function blockIds(extras?: Partial<Record<number, ProjectExtras>>, blockCount?: number) {
  const lastExtra = Math.max(-1, ...Object.keys(extras ?? {}).map((key) => Number(key)));
  const count = blockCount ?? Math.max(projects.length, lastExtra + 1);
  return Array.from({ length: count }, (_, index) => projects[index]?.id ?? `project-${index + 1}`);
}

export type ProjectPhoto = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  animated?: boolean;
};

export type ProjectExtras = {
  title?: string;
  titleSize?: number;
  photos?: readonly ProjectPhoto[];
  watchPhotos?: readonly PopupSlide[];
  watchPhotoGap?: number;
  watchRowGap?: number;
  watchBoard?: boolean;
};

function slideRows(slides: readonly PopupSlide[]) {
  const rows: string[][] = [];
  for (const slide of slides) {
    if (Array.isArray(slide)) {
      rows.push(slide.map((photo) => photo.src));
      continue;
    }
    if ("photos" in slide) {
      rows.push(slide.photos.map((photo) => photo.src));
      continue;
    }
    if ("src" in slide) rows.push([slide.src]);
  }
  return rows;
}

function safeUrl(value: string) {
  const raw = value.trim();
  if (!raw || raw.length > 500) return "";
  if (raw.startsWith("/") && !raw.startsWith("//") && !raw.includes("\\") && !raw.includes("\0")) return raw;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "http:" && url.protocol !== "https:" && url.protocol !== "mailto:") return "";
    if (url.protocol !== "mailto:" && !url.hostname.includes(".")) return "";
    return url.toString();
  } catch {
    return "";
  }
}

function LinkEditor({ id }: { id: string }) {
  const site = useSite();
  const value = site.text(id, "");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  const skip = useRef(false);
  const shown = value.trim();

  const save = async () => {
    const next = draft.trim();
    if (next && !safeUrl(next)) {
      setError("Нужна ссылка: https://…, почта или страница сайта");
      return;
    }
    const problem = await site.setText(id, next);
    if (problem) {
      setError(problem);
      return;
    }
    setError("");
    setEditing(false);
  };

  if (!editing) {
    return (
      <button
        type="button"
        className="pb-link-edit"
        onClick={() => {
          setDraft(value);
          setError("");
          setEditing(true);
        }}
      >
        {shown || "Добавить ссылку"}
      </button>
    );
  }

  return (
    <>
      <input
        className="pb-link-input"
        value={draft}
        autoFocus
        inputMode="url"
        placeholder="https://"
        aria-label="Ссылка кнопки"
        onChange={(event) => setDraft(event.target.value)}
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            skip.current = true;
            setEditing(false);
          }
          if (event.key === "Enter") {
            event.preventDefault();
            void save();
          }
        }}
        onBlur={() => {
          if (skip.current) {
            skip.current = false;
            return;
          }
          void save();
        }}
      />
      {error ? <span className="admin-note">{error}</span> : null}
    </>
  );
}

function BlockLink({ textKey, slot }: { textKey: string; slot: 1 | 2 }) {
  const site = useSite();
  const labelId = `${textKey}.link.${slot}.label`;
  const hrefId = `${textKey}.link.${slot}.href`;
  const label = site.text(labelId, "").trim();
  const url = safeUrl(site.text(hrefId, ""));

  if (!site.isAdmin) {
    if (!url) return null;
    const external = url.startsWith("http");
    return (
      <a
        className={`${siteButtonOutlineClass} pb-action`}
        href={url}
        {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      >
        {label || "Ссылка"}
      </a>
    );
  }

  return (
    <div className={`${siteButtonOutlineClass} pb-action pb-action--edit`}>
      <EditableText id={labelId} fallback="Текст кнопки" hanging={false} />
      <LinkEditor id={hrefId} />
    </div>
  );
}

function savedSlides(rows: readonly (readonly string[])[]): PopupSlide[] {
  return rows.flatMap((row) => {
    if (row.length === 1) return [{ src: row[0], alt: "" }];
    if (row.length > 1) return [row.map((src) => ({ src, alt: "" }))];
    return [];
  });
}

function ProjectBlock({
  id,
  slug,
  textKey,
  anchor,
  first = false,
  extras,
  popupSaved,
}: {
  id: string;
  slug: string;
  textKey: string;
  anchor: string;
  first?: boolean;
  extras?: ProjectExtras;
  popupSaved?: readonly (readonly string[])[];
}) {
  const site = useSite();
  const [studio, setStudio] = useState(false);
  const [blockError, setBlockError] = useState("");
  const photos = extras?.photos;
  const titleFallback = extras?.title ?? "LOREM\nIPSUM.";
  const slots = photos?.length ? photos.length : 3;
  const builtinPopup = extras?.watchPhotos;
  const savedCount = popupSaved?.reduce((sum, row) => sum + row.length, 0) ?? 0;
  const watchImages = popupSaved ? savedSlides(popupSaved) : builtinPopup;
  const popupReady = popupSaved ? savedCount > 0 : (builtinPopup?.length ?? 0) > 0;
  const editorRows = popupSaved ?? (builtinPopup ? slideRows(builtinPopup) : []);

  return (
    <Reveal as="article" className={first ? "pb-project pb-project-first" : "pb-project reveal"} id={anchor}>
      <div className="pb-project-main">
        <h2
          className={extras?.title ? "pb-project-title pb-project-title--fit" : "pb-project-title"}
          style={
            extras?.titleSize
              ? { fontSize: extras.titleSize, lineHeight: `${extras.titleSize + 4}px` }
              : undefined
          }
        >
          <EditableText id={`${textKey}.title`} fallback={titleFallback} />
        </h2>
        <div className="pb-copy">
          <p>
            <EditableText id={`${textKey}.body1`} fallback={BODY_A} />
          </p>
        </div>
        <div className="pb-actions">
          <div className="pb-action-row">
            <BlockLink textKey={textKey} slot={1} />
            <BlockLink textKey={textKey} slot={2} />
          </div>
          {watchImages && watchImages.length > 0 ? (
            <WatchProjectButton
              images={watchImages ?? []}
              photoGap={popupSaved ? 0 : extras?.watchPhotoGap}
              rowGap={popupSaved ? 5 : extras?.watchRowGap}
              board={popupSaved ? false : extras?.watchBoard}
              textId={`${textKey}.watch`}
            />
          ) : !site.isAdmin ? (
            <Link className={`${siteButtonOutlineClass} pb-watch`} href={`#${anchor}`}>
              <EditableText id={`${textKey}.watch`} fallback="Смотреть проект" hanging={false} />
            </Link>
          ) : null}
        </div>
        {site.isAdmin ? (
          <div className="admin-tools">
            <button type="button" className={`${siteButtonOutlineClass} admin-add`} onClick={() => setStudio(true)}>
              {popupReady ? "Редактировать поп-ап" : "Создать поп-ап"}
            </button>
            <button
              type="button"
              className="admin-delete"
              onClick={() => {
                if (!window.confirm("Удалить этот блок?")) return;
                void site.deleteBlock(slug, id).then((problem) => setBlockError(problem ?? ""));
              }}
            >
              Удалить блок
            </button>
            {blockError ? <p className="admin-note">{blockError}</p> : null}
          </div>
        ) : null}
      </div>
      <div className="pb-gallery" aria-hidden={photos ? undefined : true}>
        {Array.from({ length: slots }, (_, shot) => {
          const photo = photos?.[shot];
          const editKey = photo ? `photo:${photo.src}` : `slot:${textKey}.${shot}`;
          return (
            <div key={editKey} className={shot === 0 ? "pb-shot pb-shot-large" : "pb-shot pb-shot-small"}>
              {photo ? (
                <ProtectedImage
                  src={photo.src}
                  editKey={editKey}
                  alt={photo.alt}
                  fill
                  unoptimized
                  priority={first}
                  fetchPriority={first ? "high" : "auto"}
                  sizes={shot === 0 ? "726px" : "353px"}
                  className="pb-shot-image"
                />
              ) : (
                <EmptyShot editKey={editKey} />
              )}
            </div>
          );
        })}
      </div>
      {studio ? (
        <PopupStudio slug={slug} blockId={id} rows={editorRows} onClose={() => setStudio(false)} />
      ) : null}
    </Reveal>
  );
}

function EmptyShot({ editKey }: { editKey: string }) {
  const src = useSite().imageSrc(editKey, "");
  if (!src) return <PhotoControls editKey={editKey} hasPhoto={false} />;
  return (
    <ProtectedImage
      src={src}
      editKey={editKey}
      alt=""
      fill
      unoptimized
      fetchPriority="auto"
      sizes="726px"
      className="pb-shot-image"
    />
  );
}

function CategoryFooter() {
  return (
    <Reveal as="footer" className="site-footer reveal">
      <div className="site-footer-bg" aria-hidden>
        <Image
          src="/footer-background.webp"
          alt=""
          fill
          unoptimized
          loading="eager"
          fetchPriority="low"
          sizes="1440px"
          className="site-footer-image"
        />
      </div>

      <div className="site-footer-inner">
        <h2 className="site-footer-title">
          <EditableText id="footer.title" fallback={"Соцсети\nи контакты."} />
        </h2>

        <p className="site-footer-question">
          <EditableText id="footer.prompt" fallback="Есть вопросы? Напишите!" />
        </p>

        <div className="site-footer-actions">
          <div className="site-footer-contact">
            <MailtoLink className={siteButtonOutlineClass} />
            <Link className={siteButtonPrimaryClass} href="/#brief">
              <EditableText id="cta.brief" fallback="Заполнить бриф" hanging={false} />
            </Link>
          </div>

          <div className="site-footer-socials">
            <SocialLinks className={siteButtonOutlineClass} />
          </div>
        </div>

        <div className="site-footer-meta">
          <span>
            <EditableText id="meta.name" fallback="Andromeda Design" hanging={false} />
          </span>
          <span>
            <EditableText id="meta.city" fallback="Санкт-Петербург" />
          </span>
          <span>
            <EditableText id="meta.year" fallback="2026" hanging={false} />
          </span>
        </div>
      </div>
    </Reveal>
  );
}

export function PortfolioCategoryPage({
  slug,
  heading,
  lead,
  leadText,
  projectExtras,
  blockCount,
}: {
  slug: string;
  heading: string;
  lead?: ReactNode;
  leadText?: string;
  projectExtras?: Partial<Record<number, ProjectExtras>>;
  blockCount?: number;
}) {
  const site = useSite();
  const [blockError, setBlockError] = useState("");
  const base = blockIds(projectExtras, blockCount);
  const layout = site.pageLayout(slug);
  const blocks = [
    ...layout.added.map((id) => ({
      id,
      textKey: `pf.${slug}.${id}`,
      anchor: id,
      extras: undefined,
      popupSaved: layout.popups[id],
    })),
    ...base.flatMap((anchor, index) => {
      const id = String(index);
      if (layout.hidden.includes(id)) return [];
      return [
        {
          id,
          textKey: `pf.${slug}.${index}`,
          anchor,
          extras: projectExtras?.[index],
          popupSaved: Object.prototype.hasOwnProperty.call(layout.popups, id) ? layout.popups[id] : undefined,
        },
      ];
    }),
  ];
  const leadFallback = leadText ?? (typeof lead === "string" ? lead : DEFAULT_LEAD);

  return (
    <main className="pb-page">
      <div className="relative z-20">
        <Header />
      </div>

      <PhotobooksScale>
        <div
          className="pb-sheet"
          data-artboard-width={ARTBOARD_WIDTH}
          data-content-inset={CONTENT_INSET}
        >
          <div className="pb-bg" aria-hidden>
            <Image
              src="/photobooks-background.webp"
              alt=""
              fill
              priority
              unoptimized
              sizes="2130px"
              className="pb-bg-image"
            />
          </div>
          <div className="pb-frame">
            <div data-first-screen>
              <div className="pb-intro">
                <h1 className="pb-title">
                  <EditableText id={`pf.${slug}.heading`} fallback={heading} hanging={false} />
                </h1>

                <p className="pb-lead">
                  <EditableText id={`pf.${slug}.lead`} fallback={leadFallback} />
                </p>
              </div>

              {site.isAdmin && layout.added.length < 12 ? (
                <button
                  type="button"
                  className={`${siteButtonOutlineClass} admin-add`}
                  onClick={() => {
                    void site.addBlock(slug).then((problem) => setBlockError(problem ?? ""));
                  }}
                >
                  Добавить блок
                </button>
              ) : null}
              {blockError ? <p className="admin-note">{blockError}</p> : null}
              {blocks[0] ? (
                <ProjectBlock
                  id={blocks[0].id}
                  slug={slug}
                  textKey={blocks[0].textKey}
                  anchor={blocks[0].anchor}
                  first
                  extras={blocks[0].extras}
                  popupSaved={blocks[0].popupSaved}
                />
              ) : null}
            </div>

            {blocks.slice(1).map((block) => (
              <ProjectBlock
                key={block.id}
                id={block.id}
                slug={slug}
                textKey={block.textKey}
                anchor={block.anchor}
                extras={block.extras}
                popupSaved={block.popupSaved}
              />
            ))}
          </div>

          <CategoryFooter />
        </div>
      </PhotobooksScale>
    </main>
  );
}
