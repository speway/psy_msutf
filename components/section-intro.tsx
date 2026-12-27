import { DrawMark } from "@/components/draw-mark";
import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { getTranslations, localizeHref } from "@/lib/i18n";

export function SectionIntro({
  title,
  description,
  eyebrow,
  number,
  lang,
}: {
  title: string;
  description?: string;
  eyebrow: string;
  number: string;
  lang: string;
}) {
  const t = getTranslations(lang);
  return (
    <section className="section-intro">
      <div className="container">
        <div className="section-intro-top">
          <Link href={localizeHref("/", lang)}>
            <ArrowUpLeft size={16} aria-hidden="true" />
            {t.nav.shortTitle}
          </Link>
          <span>
            {number}
            {eyebrow !== title && <> / {eyebrow}</>}
          </span>
        </div>
        <div className="section-intro-main">
          <div>
            <h1>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          <span className="section-intro-index" aria-hidden="true">
            <DrawMark viewBox="0 0 300 180">
              {Array.from({ length: 15 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="150"
                  cy="90"
                  rx="144"
                  ry="50"
                  transform={`rotate(${i * 4 - 28} 150 90)`}
                />
              ))}
            </DrawMark>
            <b>{number}</b>
          </span>
        </div>
      </div>
    </section>
  );
}
