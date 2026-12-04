import { ProtectedImage } from "@/components/ProtectedImage";

type MediaSlotProps = {
  src?: string;
  alt?: string;
  className?: string;
  editKey?: string;
};

/** Серая плашка #D9D9D9. Появляется фото, когда в `src` указан путь. */
export function MediaSlot({ src, alt = "", className = "", editKey }: MediaSlotProps) {
  return (
    <div className={`relative overflow-hidden bg-[#D9D9D9] ${className}`}>
      <ProtectedImage src={src ?? ""} alt={alt} fill sizes="640px" editKey={editKey} />
    </div>
  );
}
