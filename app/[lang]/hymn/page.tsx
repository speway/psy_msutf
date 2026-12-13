import { SectionIntro } from "@/components/section-intro";
import type { Metadata } from "next";
import { getTranslations } from "@/lib/i18n";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const appName = getTranslations(lang).appName;

  return {
    title: `${lang === "uz" ? "Ijtimoiy psixolog balladasi (Gimni)" : lang === "en" ? "Ballad (Hymn) of the Social Psychologist" : "Баллада (Гимн) социального психолога"} — ${appName}`,
    description:
      lang === "uz"
        ? "«Ijtimoiy psixolog balladasi (Gimni)». Muallif: G.M. Andreyeva, musiqa: T.Yu. Bazarov."
        : lang === "en"
          ? '"Ballad (Hymn) of the Social Psychologist". Words by G.M. Andreeva, music by T.Yu. Bazarov.'
          : "«Баллада (Гимн) социального психолога». Слова Г.М. Андреевой, музыка Т.Ю. Базарова.",
  };
}

const STANZAS = [
  [
    "Ты покидаешь «Альму-Матерь»,",
    "Усвоив уйму всяких знаний.",
    "Из них, как общий знаменатель,",
    "Ты извлеки ряд пожеланий:",
  ],
  [
    "В общенье будь ты компетентным,",
    "Владей искусством интеракций,",
    "Будь хоть не явным, но латентным",
    "Производителем аттракций.",
  ],
  [
    "И коль вербалику заело,",
    "Включай ты мимику тотчас,",
    "И жесты рук, и позы тела,",
    "И, наконец, контакты глаз.",
  ],
  [
    "Атрибутивные модели,",
    "Как средство, очень хороши:",
    "По ним причины поведенья,",
    "Коль их не знаешь, — припиши!",
  ],
  [
    "В межгрупповом соревнованье",
    "Не исповедуй эгоизм",
    "И истребляй до основанья",
    "Ингрупповой фаворитизм.",
  ],
  [
    "И коль проявишь ты тактичность,",
    "Не будешь в поведенье глуп,",
    "Приобретешь ты идентичность",
    "Среди больших и малых групп.",
  ],
  [
    "Пик твоего самосознанья",
    "Наступит в тот святой момент,",
    "Когда поймешь других желанья,",
    "Как будто сам ты свой клиент…",
  ],
  [
    "И чтоб не был твой путь печальным,",
    "Ты повторяй себе стократ:",
    "«Ведь я — ПСИХОЛОГ СОЦИАЛЬНЫЙ,",
    "Народу лучший друг и брат!»",
  ],
];

export default async function LangHymnPage({ params }: Props) {
  const { lang } = await params;
  const wordsLabel = lang === "uz" ? "So'z" : lang === "en" ? "Words" : "Слова";
  const musicLabel =
    lang === "uz" ? "Musiqa" : lang === "en" ? "Music" : "Музыка";

  return (
    <div className="relative animate-in fade-in duration-700 ">
      <SectionIntro
        lang={lang}
        number="05.6"
        eyebrow={getTranslations(lang).nav.archive}
        title={
          lang === "uz"
            ? "Ijtimoiy psixolog balladasi (Gimni)"
            : lang === "en"
              ? "Ballad (Hymn) of the Social Psychologist"
              : "Баллада (Гимн) социального психолога"
        }
        description={
          wordsLabel + " — Г.М. Андреева · " + musicLabel + " — Т.Ю. Базаров"
        }
      />
      <article lang="ru" className="mx-auto px-5 py-12 max-w-2xl">
        <div className="relative">
          {STANZAS.map((stanza, stanzaIndex) => (
            <div
              key={stanzaIndex}
              className="mb-7 last:mb-0 animate-in fade-in duration-700"
              style={{ animationDelay: `${200 + stanzaIndex * 80}ms` }}
            >
              {stanza.map((line, lineIndex) => (
                <p
                  key={lineIndex}
                  className="text-base md:text-lg leading-relaxed text-bauhaus-blue/80 font-serif"
                >
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-bauhaus-blue/15">
          <div className="h-px w-14 bg-bauhaus-ochre/40" />
          <p className="mt-3 text-xs font-sans text-muted-foreground uppercase tracking-wider">
            10 Саммит психологов, Санкт-Петербург, 5 июня 2016 г.
          </p>
        </div>
      </article>
    </div>
  );
}
