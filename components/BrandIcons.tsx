import { ProtectedImage } from "@/components/ProtectedImage";

const icons: Record<string, string> = {
  ps: "/icons/ps.png",
  ai: "/icons/ai.png",
  id: "/icons/id.png",
  ae: "/icons/ae.png",
  figma: "/icons/figma.png",
  banana: "/icons/banana.png",
  chatgpt: "/icons/chatgpt.png",
  seedream: "/icons/seedream.png",
};

export function BrandIcon({ name }: { name: string }) {
  const src = icons[name];
  if (!src) return null;

  return (
    <ProtectedImage src={src} alt="" width={66} height={66} unoptimized editable={false} className="tool-card__icon" />
  );
}
