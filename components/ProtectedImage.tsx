"use client";

import Image, { type ImageProps } from "next/image";
import { PhotoControls } from "@/components/PhotoControls";
import { useSite } from "@/components/site-context";

export function protectedSrc(src: string) {
  if (!src.startsWith("/") || src.startsWith("//")) return src;
  return `/protected${src}`;
}

export function displayedSrc(src: string) {
  if (!src.startsWith("/") || src.startsWith("//")) return src;
  const joiner = src.includes("?") ? "&" : "?";
  return `${src}${joiner}v=3`;
}

type ProtectedImageProps = ImageProps & {
  editable?: boolean;
  editKey?: string;
};

export function ProtectedImage({ className, style, alt, editable = true, editKey, ...props }: ProtectedImageProps) {
  const site = useSite();
  const base = typeof props.src === "string" ? props.src : "";
  const key = editKey ?? (base ? `photo:${base}` : "");
  const shown = key ? site.imageSrc(key, base) : base;
  const viewStyle = props.fill ? style : { ...style, width: "100%", height: "100%", maxWidth: "none" };
  const eager = Boolean(props.priority);
  const loading = eager ? "eager" : "lazy";
  const fetchPriority = props.fetchPriority ?? (eager ? "high" : "low");
  const plain = Boolean(props.unoptimized && shown);

  return (
    <span className={["protected-photo", props.fill ? "protected-photo--fill" : "", className].filter(Boolean).join(" ")}>
      {shown && plain ? (
        <img
          className="protected-photo__view"
          src={displayedSrc(shown)}
          alt={alt}
          width={typeof props.width === "number" ? props.width : undefined}
          height={typeof props.height === "number" ? props.height : undefined}
          style={viewStyle}
          draggable={false}
          decoding="async"
          loading={loading}
          fetchPriority={fetchPriority}
        />
      ) : null}
      {shown && !plain ? (
        <Image
          {...props}
          src={shown}
          alt={alt}
          draggable={false}
          className="protected-photo__view"
          style={viewStyle}
          loading={eager ? undefined : "lazy"}
          fetchPriority={fetchPriority}
        />
      ) : null}
      {shown ? (
        <img
          className="protected-photo__shield"
          src={protectedSrc(shown)}
          alt=""
          aria-hidden
          draggable
          decoding="async"
          loading={loading}
          fetchPriority="low"
        />
      ) : null}
      {editable && key ? <PhotoControls editKey={key} hasPhoto={Boolean(shown)} /> : null}
    </span>
  );
}
