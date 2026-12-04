import Link from "next/link";
import { Header } from "@/components/Header";
import { EditableText } from "@/components/EditableText";
import { MailtoLink, SocialLinks } from "@/components/site-bits";

export function StatusPage({
  lines,
  ids = ["status.line.0", "status.line.1"],
}: {
  lines: readonly [string, string];
  ids?: readonly [string, string];
}) {
  return (
    <main className="status-page">
      <Header />
      <div className="status-fit">
        <div className="status-sheet">
          <h1 className="status-page__title">
            <span>
              <EditableText id={ids[0]} fallback={lines[0]} hanging={false} />
            </span>
            <span>
              <EditableText id={ids[1]} fallback={lines[1]} hanging={false} />
            </span>
          </h1>
          <footer className="status-footer">
            <div className="status-footer__inner">
              <div className="status-footer__actions">
                <div className="status-footer__contact">
                  <p className="status-footer__prompt">
                    <EditableText id="footer.prompt" fallback="Есть вопросы? Напишите!" />
                  </p>
                  <MailtoLink className="status-footer__button status-footer__button--ghost" />
                  <Link className="status-footer__button status-footer__button--fill" href="/#brief">
                    <EditableText id="cta.brief" fallback="Заполнить бриф" hanging={false} />
                  </Link>
                </div>
                <div className="status-footer__socials">
                  <SocialLinks className="status-footer__button status-footer__button--ghost" />
                </div>
              </div>
              <div className="status-footer__meta">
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
          </footer>
        </div>
      </div>
    </main>
  );
}
