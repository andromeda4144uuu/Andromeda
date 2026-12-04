"use client";

import { EditableText } from "@/components/EditableText";
import { useSite } from "@/components/site-context";
import { contactEmail, mailtoAddress, socials } from "@/lib/content";

export function ProjectCount({ id, count }: { id: string; count: string }) {
  const value = useSite().text(`project.${id}.count`, count);
  const space = value.indexOf(" ");
  const figure = space === -1 ? value : value.slice(0, space);
  const label = space === -1 ? "" : value.slice(space);
  return (
    <EditableText id={`project.${id}.count`} fallback={count} className="portfolio-card__count" hanging={false}>
      <span className="portfolio-card__count-value">{figure}</span>
      {label ? <span className="portfolio-card__count-label">{label}</span> : null}
    </EditableText>
  );
}

export function MailtoLink({
  className,
  subject,
  labelId,
  label,
}: {
  className?: string;
  subject?: string;
  labelId?: string;
  label?: string;
}) {
  const email = mailtoAddress(useSite().text("contact.email", contactEmail));
  const href = subject ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : `mailto:${email}`;
  return (
    <a className={className} href={href}>
      {labelId ? (
        <EditableText id={labelId} fallback={label ?? ""} hanging={false} />
      ) : (
        <EditableText id="contact.email" fallback={contactEmail} hanging={false} />
      )}
    </a>
  );
}

export function SocialLinks({ className }: { className: string }) {
  return socials.map((item, index) => (
    <a key={item.href} className={className} href={item.href} target="_blank" rel="noreferrer">
      <EditableText id={`social.${index}`} fallback={item.label} hanging={false} />
    </a>
  ));
}
