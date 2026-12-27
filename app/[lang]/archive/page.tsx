import { SectionIntro } from "@/components/section-intro";
import type { Metadata } from "next";

import { ArchiveBrowser } from "@/components/archive-browser";
import { getTranslations, localizeHref } from "@/lib/i18n";
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const t = getTranslations(lang);

  return {
    title: `${t.archive.title} — ${t.appName}`,
    description: t.archive.desc,
    openGraph: {
      title: `${t.archive.title} — ${t.appName}`,
      description: t.archive.desc,
      images: [{ url: "/og/og-main.png", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${t.archive.title} — ${t.appName}`,
      description: t.archive.desc,
    },
  };
}

export default async function LangArchivePage({ params }: Props) {
  const { lang } = await params;
  const t = getTranslations(lang);

  const ARCHIVE_ITEM_HREFS = [
    localizeHref("/history", lang),
    localizeHref("/history", lang),
    localizeHref("/hymn", lang),
    localizeHref("/department", lang),
    localizeHref("/projects", lang),
    localizeHref("/people", lang),
  ];

  return (
    <div className="page-archive relative">
      <SectionIntro
        title={t.archive.title}
        description={t.archive.desc}
        eyebrow={t.archive.badge}
        number="05"
        lang={lang}
      />

      <section className="container mx-auto px-4 py-8 md:py-12">
        <ArchiveBrowser
          items={t.archive.items}
          hrefs={ARCHIVE_ITEM_HREFS}
          label={t.archive.label}
          lang={lang}
        />
      </section>
    </div>
  );
}
