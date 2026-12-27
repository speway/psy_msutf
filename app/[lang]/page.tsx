import { DrawMark } from "@/components/draw-mark";
import { RevealLink } from "@/components/motion-shell";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  GraduationCap,
  DraftingCompass,
  Clock3,
} from "lucide-react";
import { learningLabs } from "@/lib/learning-labs";
import { LabPlate } from "@/components/lab-plate";
import { getSitePosts } from "@/lib/post-source";
import { normalizePosts } from "@/lib/normalize";
import { PsychologyMap } from "@/components/psychology-map";
import { getTranslations, localizeHref } from "@/lib/i18n";
import { mapTitle } from "@/data/schools";
import { glossaryTerms } from "@/data/glossary";
import { homeEditorial } from "@/data/home-editorial";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = getTranslations(lang);
  return {
    title: t.appName,
    description: t.description,
    openGraph: {
      title: t.appName,
      description: t.description,
      images: [{ url: "/og/og-main.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: t.appName,
      description: t.description,
      images: ["/og/og-main.png"],
    },
  };
}

export default async function LangHomePage({ params }: Props) {
  const { lang } = await params;
  const t = getTranslations(lang);
  const c =
    homeEditorial[lang as keyof typeof homeEditorial] ?? homeEditorial.ru;
  const lh = (href: string) => localizeHref(href, lang);
  const posts = normalizePosts(getSitePosts());
  const latest = [...posts]
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
    .slice(0, 3);
  const { heading: labHeading, tools } = learningLabs(lang);
  const labels = {
    ru: {
      publications: "публикации",
      labs: "лаборатории",
      minutes: "мин чтения",
      figure: "Рис.",
    },
    en: {
      publications: "publications",
      labs: "labs",
      minutes: "min read",
      figure: "Fig.",
    },
    uz: {
      publications: "nashr",
      labs: "laboratoriya",
      minutes: "daq. o‘qish",
      figure: "Rasm",
    },
  };
  const { publications, labs, minutes, figure } =
    labels[lang as keyof typeof labels] ?? labels.ru;
  const today = glossaryTerms[new Date().getUTCDate() % glossaryTerms.length];
  return (
    <div className="psychology-home">
      <section className="editorial-hero container">
        <div className="editorial-hero-copy">
          <p className="editorial-eyebrow">
            <span className="editorial-rule" />
            {c.eyebrow}
          </p>
          <h1>
            {c.title}
            <br />
            {c.titleLine} <br />
            <em>{c.titleAccent}</em>
          </h1>
          <p className="editorial-lead">{c.lead}</p>
          <div className="editorial-actions">
            <Link href={lh("/roadmap")} className="editorial-button">
              {c.start}
              <ArrowUpRight size={19} aria-hidden="true" />
            </Link>
            <Link href={lh("/publications")} className="editorial-text-link">
              {t.nav.publications}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="sector-index">
            <span>
              <b>{posts.length}</b> {publications}
            </span>
            <span>
              <b>{tools.length}</b> {labs}
            </span>
            <span>RU / EN / UZ</span>
          </div>
        </div>
        <figure className="editorial-hero-art">
          <div className="editorial-image-wrap">
            <Image
              src="/assets/psychology-perception.webp"
              alt={c.visualAlt}
              fill
              priority
              sizes="(max-width: 700px) 92vw, (max-width: 1100px) 44vw, 560px"
            />
          </div>
          <span className="psi-seal" aria-hidden="true">
            <DrawMark
              className="absolute inset-0 size-full opacity-85"
              viewBox="0 0 100 100"
            >
              <circle cx="50" cy="50" r="43.5" />
            </DrawMark>
            Ψ
          </span>
          <figcaption>
            <b>{figure} 01</b>
            <strong>{c.visualLabel}</strong>
            <span>{c.visualCaption}</span>
          </figcaption>
        </figure>
      </section>

      <section className="practice-section container" id="practice">
        <div className="editorial-section-head">
          <p className="editorial-eyebrow">{c.labLabel}</p>
          <h2>{labHeading}</h2>
        </div>
        <div className="practice-grid">
          {tools.map(({ title, href, tag, desc, kind }, index) => {
            const Icon =
              kind === "exams"
                ? GraduationCap
                : kind === "research"
                  ? DraftingCompass
                  : null;
            return (
              <RevealLink
                external
                index={index}
                key={href}
                className={Icon ? "practice-link" : "practice-card"}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {Icon ? (
                  <>
                    <Icon aria-hidden="true" />
                    <strong>{title}</strong>
                  </>
                ) : (
                  <>
                    <LabPlate distribution={kind === "stats"} />
                    <span className="practice-tag">{tag}</span>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                    <span className="practice-cta">
                      {c.open} <ArrowRight size={18} aria-hidden="true" />
                    </span>
                  </>
                )}
                <ArrowUpRight size={22} aria-hidden="true" />
              </RevealLink>
            );
          })}
        </div>
      </section>

      <section className="knowledge-section container">
        <div className="editorial-section-head">
          <p className="editorial-eyebrow">{c.knowledgeLabel}</p>
          <h2>{t.map.heading}</h2>
        </div>
        <div className="knowledge-grid">
          <RevealLink className="term-feature" href={lh("/glossary")}>
            <span className="editorial-eyebrow">{t.glossaryUI.termOfDay}</span>
            <h3 lang="ru">{today.title}</h3>
            <p lang="ru">{today.shortDefinition}</p>
            <span className="practice-cta">
              {t.nav.glossary} · {glossaryTerms.length}{" "}
              <ArrowRight size={18} aria-hidden="true" />
            </span>
          </RevealLink>
          <PsychologyMap
            heading={t.map.heading}
            description={t.map.description}
            nodes={t.map.nodes}
            locale={lang}
          />
        </div>
        <Link href={lh("/disciplines#schools")} className="editorial-text-link my-4">{mapTitle(lang)} <ArrowRight size={18} aria-hidden="true" /></Link>
        <RevealLink href={lh("/roadmap")} className="route-feature">
          <div>
            <h3>
              {t.roadmapUI.heading} {t.roadmapUI.headingLine2}
            </h3>
            <p>{t.roadmapUI.description}</p>
          </div>
          <span className="route-steps" aria-hidden="true">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i}>0{i + 1}</span>
            ))}
          </span>
          <ArrowUpRight aria-hidden="true" />
        </RevealLink>
      </section>

      <section className="journal-section">
        <div className="container">
          <div className="editorial-section-head">
            <p className="editorial-eyebrow">{c.latestLabel}</p>
            <h2>{c.latestTitle}</h2>
            <Link href={lh("/publications")} className="editorial-text-link">
              {c.latestAll}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <div className="journal-grid">
            {latest.map((post, index) => (
              <RevealLink
                index={index}
                href={lh(`/posts/${post.id}`)}
                className={`journal-card journal-card-${index}`}
                key={post.id}
              >
                <div className="journal-card-top">
                  <span>
                    {t.publications.rubrics[post.rubric] || post.rubric}
                  </span>
                  <span>
                    <Clock3 size={14} aria-hidden="true" />{" "}
                    {Math.ceil(
                      post.contentClean.trim().split(/\s+/).length / 200
                    )}{" "}
                    {minutes}
                  </span>
                </div>
                <h3 lang="ru">{post.cleanTitle}</h3>
                {index === 0 && <p lang="ru">{post.excerpt}</p>}
                <div className="journal-card-bottom">
                  <time dateTime={post.date}>
                    {new Intl.DateTimeFormat(
                      lang === "uz"
                        ? "uz-UZ"
                        : lang === "en"
                          ? "en-GB"
                          : "ru-RU",
                      {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                      }
                    ).format(new Date(post.date))}
                  </time>
                  <span className="sr-only">{c.latestRead}</span>
                  <ArrowUpRight size={24} aria-hidden="true" />
                </div>
              </RevealLink>
            ))}
          </div>
        </div>
      </section>

      <section className="community-section container">
        <p className="editorial-eyebrow">04 / {c.communityLabel}</p>
        <div className="community-inner">
          <h2>
            {c.communityTitle}
            <br />
            <em>{c.communityAccent}</em>
          </h2>
          <div>
            <p>{c.communityDesc}</p>
            <div className="editorial-actions">
              <a
                href="https://t.me/psy_msutf"
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-button"
              >
                {c.communityCta}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <Link href={lh("/contacts")} className="editorial-text-link">
                {c.contacts}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
