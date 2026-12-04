import { EditableText } from "@/components/EditableText";
import { Reveal } from "@/components/Reveal";
import { MailtoLink, SocialLinks } from "@/components/site-bits";

export function SiteFooter() {
  return (
    <Reveal as="footer" id="footer" className="footer reveal">
      <div className="footer-frame">
        <h2 className="footer-title font-display">
          <EditableText id="footer.title" fallback={"Соцсети\nи контакты."} />
        </h2>
        <p className="footer-prompt">
          <EditableText id="footer.prompt" fallback="Есть вопросы? Напишите!" />
        </p>
        <MailtoLink className="footer-mail" />
        <div className="footer-socials">
          <SocialLinks className="footer-social" />
        </div>
        <div className="footer-meta">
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
