import Image from "next/image";
import { EditableText } from "@/components/EditableText";
import { Reveal } from "@/components/Reveal";
import { MailtoLink } from "@/components/site-bits";
import { briefUrl } from "@/lib/content";

const ART_WIDTH = 1737;
const ART_HEIGHT = 1626;

export function WorkTogether() {
  return (
    <Reveal as="section" id="brief" className="section-block together reveal">
      <Image
        src="/bg-together.webp"
        alt=""
        width={ART_WIDTH}
        height={ART_HEIGHT}
        priority
        unoptimized
        draggable={false}
        className="together-art"
      />
      <div className="together-frame">
        <h2 className="together-title font-display">
          <EditableText id="together.title" fallback={"Let's work\ntogether!"} hanging={false} />
        </h2>
        <p className="together-lead">
          <span>
            <EditableText
              id="together.lead1"
              fallback="Вам нужно сделать проект? Заполните бриф, оставьте контактные данные и ожидайте связи"
            />
          </span>
          <span>
            <EditableText id="together.lead2" fallback="в ближайшее время! Обсудим проект и начнем дизайнить!" />
          </span>
        </p>
        <div className="together-actions">
          <MailtoLink className="together-button together-button--ghost" labelId="cta.contact" label="Связаться напрямую" />
          <a className="together-button together-button--fill" href={briefUrl}>
            <EditableText id="cta.brief" fallback="Заполнить бриф" hanging={false} />
          </a>
        </div>
      </div>
    </Reveal>
  );
}
