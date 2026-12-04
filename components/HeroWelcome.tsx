"use client";

import { EditableText } from "@/components/EditableText";
import { useSite } from "@/components/site-context";
import { fixHanging } from "@/lib/typography";

const roles = [
  "коммуникационный дизайнер",
  "графический дизайнер",
  "бренд-дизайнер",
  "иллюстратор и дизайнер",
];

export function HeroWelcome() {
  const site = useSite();
  const spoken = roles.map((role, index) => site.text(`hero.role.${index}`, role)).join(", ");

  return (
    <section className="hero-copy">
      <h1 className="hero-title font-display uppercase text-white">
        <EditableText id="hero.title" fallback={"Hello\nWorld!"} hanging={false} />
      </h1>
      <div className="hero-subtitle">
        <p className="hero-role font-extralight" aria-label={fixHanging(`Я ${spoken}`)}>
          <span className="hero-role__prefix" aria-hidden="true">
            <EditableText id="hero.prefix" fallback="Я" hanging={false} />
          </span>
          <span className="hero-role__viewport" aria-hidden="true">
            <span className="hero-role__track">
              {[...roles, roles[0]].map((line, index) => (
                <span key={`${line}-${index}`}>
                  <EditableText id={`hero.role.${index % roles.length}`} fallback={line} />
                </span>
              ))}
            </span>
          </span>
        </p>
        <p className="font-semibold">
          <EditableText id="hero.you" fallback="А вы?" />
        </p>
      </div>
    </section>
  );
}
