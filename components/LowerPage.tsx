import Image from "next/image";
import Link from "next/link";
import { BrandIcon } from "@/components/BrandIcons";
import { Reveal } from "@/components/Reveal";
import { EditableText } from "@/components/EditableText";
import { MediaSlot } from "@/components/MediaSlot";
import { ProtectedImage } from "@/components/ProtectedImage";
import { ProjectCount } from "@/components/site-bits";
import { models, portrait, projects, tools } from "@/lib/content";

export function LowerPage() {
  return (
    <div className="lower">
      <Image
        src="/bg-oval.webp"
        alt=""
        width={1800}
        height={2396}
        unoptimized
        loading="eager"
        fetchPriority="low"
        className="lower-oval"
      />
      <div className="lower-content">
        <WhoSection />
        <PortfolioSection />
        <SoftwareSection />
      </div>
    </div>
  );
}

function WhoSection() {
  return (
    <Reveal as="section" id="who" className="section-block who-section reveal scroll-mt-8">
      <div className="section-frame">
        <h2 className="section-title">
          <EditableText id="who.title" fallback="Кто я?" />
        </h2>
        <div className="who-layout">
          <MediaSlot src={portrait.image} alt={portrait.alt} editKey="slot:portrait" className="who-photo" />
          <div className="who-copy">
            <div className="who-text">
              <p>
                <EditableText id="who.lead" fallback="Лера, дизайнер, художник, тревожник." />
              </p>
              <p>
                <EditableText
                  id="who.p1"
                  fallback="Создаю функциональный и эстетичный визуал. Изучаю индустрию, работая в офисах, но всегда рада взять проект на фрилансе. Частый гость дизайнерского комьюнити Санкт-Петербурга"
                />
              </p>
              <p>
                <EditableText
                  id="who.p2"
                  fallback="Ответственный и целеустремленный специалист. Всегда рада выслушать и помочь с вашей идеей, даже если она пугает."
                />
              </p>
              <a
                href="https://spb.hh.ru/resume/3f437746ff0f5fd86d0039ed1f486f774f5654?hhtmFrom=main"
                className="resume-button"
                target="_blank"
                rel="noopener noreferrer"
              >
                <EditableText id="who.resume" fallback="Смотреть резюме" hanging={false} />
              </a>
            </div>
            <div className="who-stats">
              <p className="stat-figure">
                <EditableText id="who.stat1" fallback="4+ года." />
              </p>
              <p className="stat-note">
                <EditableText id="who.stat1note" fallback="Работаю в индустрии с 2021 года" />
              </p>
              <p className="stat-figure stat-figure--years">
                <EditableText id="who.stat2" fallback="16+ лет." />
              </p>
              <p className="stat-note">
                <EditableText id="who.stat2note" fallback="Столько времени рисую, не могу остановиться" />
              </p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function PortfolioSection() {
  return (
    <Reveal as="section" id="portfolio" className="section-block reveal scroll-mt-8">
      <div className="section-frame">
        <h2 className="section-title section-title--wide">
          <EditableText id="home.portfolio.title" fallback="Портфолио." />
        </h2>
        <p className="section-lead">
          <EditableText id="home.portfolio.lead" fallback="Большие проекты и маленькие задачи" />
        </p>
        <svg className="portfolio-folder-clip" width="0" height="0" aria-hidden="true" focusable="false">
          <clipPath id="portfolio-folder" clipPathUnits="objectBoundingBox">
            <path d="M 0.0141 0.0000 L 0.0000 0.0318 L 0.0000 0.9318 L 0.0070 0.9636 L 0.0188 0.9864 L 0.0352 1.0000 L 0.9648 1.0000 L 0.9812 0.9864 L 0.9930 0.9636 L 1.0000 0.9318 L 1.0000 0.2227 L 0.9930 0.2000 L 0.9836 0.1909 L 0.4953 0.1864 L 0.4789 0.1545 L 0.4577 0.0136 L 0.4460 0.0000 Z" />
          </clipPath>
        </svg>
        <div className="portfolio-grid">
          {projects.map((project) => {
            const cover = "cover" in project ? project.cover : "";
            return (
              <Link
                key={project.id}
                id={project.id}
                href={`/portfolio/${project.id}`}
                className={cover ? "portfolio-item portfolio-item--cover" : "portfolio-item"}
              >
                {cover ? (
                  <span className="portfolio-card__cover-frame">
                    <ProtectedImage
                      src={cover}
                      alt=""
                      width={427}
                      height={303}
                      unoptimized
                      className="portfolio-card__cover"
                      style={{ objectPosition: "center top" }}
                    />
                  </span>
                ) : null}
                <span className="portfolio-card">
                  <span className="portfolio-card__inner">
                    <span className="portfolio-card__title">
                      <EditableText id={`project.${project.id}.title`} fallback={project.title} />
                    </span>
                    <span className="portfolio-card__body">
                      <span className="portfolio-card__text">
                        <EditableText id={`project.${project.id}.description`} fallback={project.description} />
                      </span>
                      <ProjectCount id={project.id} count={project.count} />
                    </span>
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </Reveal>
  );
}

function SoftwareSection() {
  return (
    <Reveal as="section" id="software" className="section-block reveal scroll-mt-8">
      <div className="section-frame">
        <h2 className="section-title">
          <EditableText id="software.title" fallback="Software." hanging={false} />
        </h2>
        <p className="section-lead">
          <EditableText id="software.lead" fallback="Какими программами владею и на каком уровне" />
        </p>
        <div className="software-grid">
          {tools.map((tool) => (
            <ToolCard key={tool.name} name={tool.name} level={tool.level} icon={tool.icon} />
          ))}
        </div>
        <p className="models-label">
          <EditableText id="software.models" fallback="AI (или ИИ) и какие модели мои любимые" />
        </p>
        <div className="software-grid">
          {models.map((tool) => (
            <ToolCard key={tool.name} name={tool.name} level={tool.level} icon={tool.icon} />
          ))}
        </div>
      </div>
    </Reveal>
  );
}

function ToolCard({ name, level, icon }: { name: string; level: string; icon: string }) {
  return (
    <article className="tool-card">
      <BrandIcon name={icon} />
      <div>
        <h3 className="tool-card__name">
          <EditableText id={`tool.${icon}.name`} fallback={name} hanging={false} />
        </h3>
        <p className="tool-card__level">
          <span className="tool-level-full">
            <EditableText id="tool.levelLabel" fallback="Уровень владения:" hanging={false} />
          </span>
          <span className="tool-level-short">Уровень</span>
          <br />
          <EditableText id={`tool.${icon}.level`} fallback={level} hanging={false} />
        </p>
      </div>
    </article>
  );
}
