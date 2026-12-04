"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { emptyPortfolioPage, type PortfolioPage } from "@/lib/portfolio-page";
import type { ContentBucket } from "@/lib/site-store";

const emptyBucket: ContentBucket = { texts: {}, images: {}, blocks: {}, portfolio: {} };

type SiteValue = {
  isAdmin: boolean;
  text: (id: string, fallback: string) => string;
  imageSrc: (key: string, fallback?: string) => string;
  extraBlocks: (slug: string) => number;
  pageLayout: (slug: string) => PortfolioPage;
  setText: (id: string, value: string) => Promise<string | null>;
  upload: (key: string, file: File) => Promise<string | null>;
  uploadFile: (key: string, file: File) => Promise<{ src: string } | { error: string }>;
  addBlock: (slug: string) => Promise<string | null>;
  deleteBlock: (slug: string, id: string) => Promise<string | null>;
  savePopup: (slug: string, id: string, rows: readonly (readonly string[])[]) => Promise<string | null>;
  addGalleryPhoto: (slug: string, id: string, src: string) => Promise<string | null>;
  removeGalleryPhoto: (slug: string, id: string, src: string) => Promise<string | null>;
  publish: () => Promise<string | null>;
  exportPack: () => Promise<string | null>;
  importPack: (file: File) => Promise<string | null>;
  logout: () => Promise<void>;
  storage: "postgres" | "file" | "";
};

const fallbackSite: SiteValue = {
  isAdmin: false,
  text: (_id, fallback) => fallback,
  imageSrc: (_key, fallback = "") => fallback,
  extraBlocks: () => 0,
  pageLayout: () => emptyPortfolioPage(),
  setText: async () => null,
  upload: async () => null,
  uploadFile: async () => ({ error: "Нужен вход" }),
  addBlock: async () => null,
  deleteBlock: async () => null,
  savePopup: async () => null,
  addGalleryPhoto: async () => null,
  removeGalleryPhoto: async () => null,
  publish: async () => null,
  exportPack: async () => null,
  importPack: async () => null,
  logout: async () => undefined,
  storage: "",
};

const SiteContext = createContext<SiteValue | null>(null);

let pending = Promise.resolve();

function track<T>(work: Promise<T>) {
  const run = pending.then(() => work);
  pending = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function whenEditsSettle() {
  return pending;
}

function own<T>(record: Record<string, T>, key: string) {
  return Object.prototype.hasOwnProperty.call(record, key);
}

export function SiteProvider({
  published,
  children,
}: {
  published: ContentBucket;
  children: ReactNode;
}) {
  const [pub, setPub] = useState(published);
  const [isAdmin, setIsAdmin] = useState(false);
  const [csrf, setCsrf] = useState("");
  const [storage, setStorage] = useState<"postgres" | "file" | "">("");
  const [draftState, setDraftState] = useState<ContentBucket>(emptyBucket);
  const draftRef = useRef<ContentBucket>(emptyBucket);
  const publishedKey = JSON.stringify(published);

  useEffect(() => {
    setPub(published);
  }, [publishedKey, published]);

  useEffect(() => {
    let cancel = false;
    fetch("/api/admin/session", { headers: { accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then(
        (
          data: {
            isAdmin?: boolean;
            csrf?: string;
            draft?: ContentBucket;
            storage?: "postgres" | "file";
          } | null,
        ) => {
        if (cancel || !data?.isAdmin || !data.csrf || !data.draft) return;
        setIsAdmin(true);
        setCsrf(data.csrf);
        if (data.storage === "postgres" || data.storage === "file") setStorage(data.storage);
        const draft = {
          ...emptyBucket,
          ...data.draft,
          portfolio: data.draft.portfolio ?? {},
        };
        draftRef.current = draft;
        setDraftState(draft);
      })
      .catch(() => undefined);
    return () => {
      cancel = true;
    };
  }, []);

  const remember = (next: ContentBucket) => {
    draftRef.current = next;
    setDraftState(next);
  };

  const changePortfolio = async (
    slug: string,
    body: Record<string, unknown>,
    failure: string,
  ) => {
    if (!isAdmin) return "Нужен вход";
    try {
      const response = await track(
        fetch("/api/admin/portfolio", {
          method: "POST",
          headers: { "content-type": "application/json", "x-csrf": csrf },
          body: JSON.stringify({ slug, ...body }),
        }),
      );
      const data = (await response.json().catch(() => ({}))) as { page?: PortfolioPage; error?: string };
      if (!response.ok || !data.page) return data.error ?? failure;
      remember({
        ...draftRef.current,
        portfolio: { ...draftRef.current.portfolio, [slug]: data.page },
      });
      return null;
    } catch {
      return failure;
    }
  };

  const value: SiteValue = {
    isAdmin,
    text(id, fallback) {
      if (isAdmin && own(draftState.texts, id)) return draftState.texts[id];
      if (own(pub.texts, id)) return pub.texts[id];
      return fallback;
    },
    imageSrc(key, fallback = "") {
      if (isAdmin && own(draftState.images, key)) return draftState.images[key];
      if (own(pub.images, key)) return pub.images[key];
      return fallback;
    },
    extraBlocks(slug) {
      if (isAdmin && own(draftState.blocks, slug)) return draftState.blocks[slug];
      return pub.blocks[slug] ?? 0;
    },
    pageLayout(slug) {
      const source = isAdmin ? draftState.portfolio : pub.portfolio;
      return source?.[slug] ?? emptyPortfolioPage();
    },
    async setText(id, text) {
      if (!isAdmin) return "Нужен вход";
      const next = { ...draftRef.current, texts: { ...draftRef.current.texts, [id]: text } };
      remember(next);
      try {
        const response = await track(
          fetch("/api/admin/content", {
            method: "PATCH",
            headers: { "content-type": "application/json", "x-csrf": csrf },
            body: JSON.stringify({ key: id, value: text }),
          }),
        );
        if (!response.ok) return "Не удалось сохранить текст";
        return null;
      } catch {
        return "Не удалось сохранить текст";
      }
    },
    async uploadFile(key, file) {
      if (!isAdmin) return { error: "Нужен вход" };
      const form = new FormData();
      form.set("key", key);
      form.set("file", file);
      try {
        const response = await track(
          fetch("/api/admin/upload", { method: "POST", headers: { "x-csrf": csrf }, body: form }),
        );
        const data = (await response.json().catch(() => ({}))) as { src?: string; error?: string };
        if (!response.ok || !data.src) return { error: data.error ?? "Не удалось загрузить фотографию" };
        remember({ ...draftRef.current, images: { ...draftRef.current.images, [key]: data.src } });
        return { src: data.src };
      } catch {
        return { error: "Не удалось загрузить фотографию" };
      }
    },
    async upload(key, file) {
      const result = await value.uploadFile(key, file);
      return "error" in result ? result.error : null;
    },
    async addBlock(slug) {
      return changePortfolio(slug, { action: "add" }, "Не удалось добавить блок");
    },
    async deleteBlock(slug, id) {
      return changePortfolio(slug, { action: "delete", id }, "Не удалось удалить блок");
    },
    async savePopup(slug, id, rows) {
      return changePortfolio(slug, { action: "popup", id, rows }, "Не удалось сохранить поп-ап");
    },
    async addGalleryPhoto(slug, id, src) {
      return changePortfolio(slug, { action: "gallery-add", id, src }, "Не удалось добавить фотографию");
    },
    async removeGalleryPhoto(slug, id, src) {
      return changePortfolio(slug, { action: "gallery-remove", id, src }, "Не удалось убрать фотографию");
    },
    async publish() {
      if (!isAdmin) return "Нужен вход";
      await whenEditsSettle();
      try {
        const response = await fetch("/api/admin/publish", {
          method: "POST",
          headers: { "content-type": "application/json", "x-csrf": csrf },
          body: "{}",
        });
        if (!response.ok) return "Не удалось обновить сайт";
        const next: ContentBucket = {
          texts: { ...pub.texts, ...draftRef.current.texts },
          images: { ...pub.images, ...draftRef.current.images },
          blocks: { ...pub.blocks, ...draftRef.current.blocks },
          portfolio: { ...pub.portfolio, ...draftRef.current.portfolio },
        };
        setPub(next);
        remember(next);
        return null;
      } catch {
        return "Не удалось обновить сайт";
      }
    },
    async exportPack() {
      if (!isAdmin) return "Нужен вход";
      await whenEditsSettle();
      try {
        const response = await fetch("/api/admin/export", {
          method: "POST",
          headers: { "content-type": "application/json", "x-csrf": csrf },
          body: "{}",
        });
        if (!response.ok) return "Не удалось экспортировать";
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        const stamp = new Date().toISOString().slice(0, 10);
        anchor.href = url;
        anchor.download = `andromeda-site-content-${stamp}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
        return null;
      } catch {
        return "Не удалось экспортировать";
      }
    },
    async importPack(file) {
      if (!isAdmin) return "Нужен вход";
      try {
        const text = await file.text();
        const pack = JSON.parse(text) as unknown;
        const response = await track(
          fetch("/api/admin/import", {
            method: "POST",
            headers: { "content-type": "application/json", "x-csrf": csrf },
            body: JSON.stringify(pack),
          }),
        );
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
          uploads?: number;
        };
        if (!response.ok) return data.error ?? "Не удалось импортировать";
        window.location.reload();
        return null;
      } catch {
        return "Не удалось импортировать";
      }
    },
    async logout() {
      await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "content-type": "application/json", "x-csrf": csrf },
        body: "{}",
      });
    },
    storage,
  };

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  return useContext(SiteContext) ?? fallbackSite;
}
