"use client";

import Image from "next/image";
import { AboutFigmaPreview } from "@/components/AboutFigmaPreview";
import { EditableText } from "@/components/EditableText";
import { Header } from "@/components/Header";
import { PhotobooksScale } from "@/components/PhotobooksScale";
import { Reveal } from "@/components/Reveal";
import { MailtoLink, SocialLinks } from "@/components/site-bits";
import { useSite } from "@/components/site-context";
import { ARTBOARD_WIDTH, CONTENT_INSET } from "@/lib/artboard-fit";
import { siteButtonOutlineClass, siteButtonPrimaryClass } from "@/lib/site-buttons";
import Link from "next/link";

const FIGMA_FILE =
  "https://www.figma.com/design/uhELHaedVJcRgLP7WOIWoc/Andromeda-site-system?node-id=0-1&t=KkFlSFMF40aZDNRp-1";

const FIGMA_EMBED =
  "https://embed.figma.com/design/uhELHaedVJcRgLP7WOIWoc/Andromeda-site-system?node-id=0-1&embed-host=share";

const DESIGN_BODY =
  "UI был полностью проработан с самого начала. Еще до начала работы с нейронкой была разработана простая структура сайта и четкая дизайн система.";

const PROCESS_P1 =
  "Сайт создавался не по шаблонам, а по особой структуре и дизайну. Поэтому процесс занял больше времени, чем стандартный проект вайбкодинга.";

const PROCESS_P2 =
  "Страницы должны были точь в точь соответствовать макету. Нейронка сделала все сложное - написала работающий бэкенд и скрипты, расставила элементы в базовом html. По сути, нейросеть заменила разработчика и позволила создать сайт быстрее и продуктивнее.";

/** Desktop stays one line. Mobile inserts breaks only while the stored text is the default. */
function MobileLines({
  id,
  fallback,
  lines,
  desktopGapAt,
}: {
  id: string;
  fallback: string;
  lines: readonly string[];
  desktopGapAt?: number;
}) {
  const site = useSite();
  const value = site.text(id, fallback);
  const compact = (text: string) => text.replace(/\s+/g, "");
  if (compact(value) !== compact(lines.join(""))) {
    return <EditableText id={id} fallback={fallback} hanging={false} />;
  }
  return (
    <EditableText id={id} fallback={fallback} hanging={false}>
      {lines.map((line, index) => (
        <span key={line} className="about-line">
          {index > 0 ? <span className="about-mobile-br" /> : null}
          {index === desktopGapAt ? <span className="about-desktop-gap"> </span> : null}
          {line}
        </span>
      ))}
    </EditableText>
  );
}

function AboutFooter() {
  return (
    <Reveal as="footer" className="site-footer about-footer reveal">
      {/* Seamless black→blue glow (not footer-background.webp which seams at #0a0a0a). */}
      <div className="site-footer-bg about-footer-bg" aria-hidden>
        <Image
          src="/about/footer-bg.webp"
          alt=""
          fill
          unoptimized
          loading="eager"
          fetchPriority="low"
          sizes="1440px"
          className="site-footer-image about-footer-image"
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

export function AboutPage() {
  return (
    <main className="about-page pb-page">
      {/* Full-bleed Ref3 bg outside the scaled sheet so sides never letterbox. */}
      <div className="about-bg" aria-hidden>
        <div className="about-bg-frame">
          <Image
            src="/about/background.webp"
            alt=""
            fill
            priority
            unoptimized
            sizes="100vw"
            className="about-bg-image"
          />
        </div>
      </div>

      <div className="relative z-20">
        <Header />
      </div>

      <PhotobooksScale>
        <div
          className="about-sheet pb-sheet"
          data-artboard-width={ARTBOARD_WIDTH}
          data-content-inset={CONTENT_INSET}
        >
          {/* Same frame metrics as /portfolio/photobooks */}
          <div className="pb-frame">
            <div data-first-screen>
              <div className="pb-intro">
                <h1 className="pb-title">
                  <MobileLines id="about.hero.title" fallback="ВАЙБКОДИНГ" lines={["ВАЙБ", "КОДИНГ"]} />
                </h1>
                <p className="pb-lead">
                  <EditableText id="about.hero.sub" fallback="Слово моего 2026-го года" />
                </p>
              </div>

              {/* Same first-block grid as photobooks ProjectBlock; gallery → one Figma window */}
              <article className="pb-project pb-project-first about-design-block">
                <div className="pb-project-main">
                  <h2 className="pb-project-title">
                    <EditableText id="about.design.title" fallback={"ДИЗАЙН\nМАКЕТЫ"} hanging={false} />
                  </h2>
                  <div className="pb-copy">
                    <p>
                      <EditableText id="about.design.body" fallback={DESIGN_BODY} />
                    </p>
                  </div>
                  <div className="pb-actions">
                    <a
                      className={`${siteButtonOutlineClass} pb-watch`}
                      href={FIGMA_FILE}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <EditableText id="about.design.cta" fallback="Смотреть макет" hanging={false} />
                    </a>
                  </div>
                </div>

                <AboutFigmaPreview src={FIGMA_EMBED} title="Andromeda site system — Figma" />
              </article>
            </div>

            <section className="pb-project about-process-block">
              <div className="about-process-main">
                <h2 className="pb-project-title about-process-title">
                  <MobileLines
                    id="about.process.title"
                    fallback="ПРОЦЕСС ВАЙБКОДИНГА"
                    lines={["ПРОЦЕСС", "ВАЙБ", "КОДИНГА"]}
                    desktopGapAt={1}
                  />
                </h2>
                <div className="pb-copy about-process-copy">
                  <p>
                    <EditableText id="about.process.p1" fallback={PROCESS_P1} />
                  </p>
                  <p>
                    <EditableText id="about.process.p2" fallback={PROCESS_P2} />
                  </p>
                </div>
              </div>
            </section>
          </div>

          <AboutFooter />
        </div>
      </PhotobooksScale>
    </main>
  );
}
