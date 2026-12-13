import { homeEditorial } from "@/data/home-editorial";
import type { Lang } from "./i18n";

const names = {
  ru: {
    heading: "Учебные лаборатории",
    exams: "Экзаменариум ГОСы",
    research: "Конструктор исследования",
  },
  en: {
    heading: "Learning labs",
    exams: "State exam practice",
    research: "Research designer",
  },
  uz: {
    heading: "O‘quv laboratoriyalari",
    exams: "Davlat imtihonlari",
    research: "Tadqiqot konstruktori",
  },
};

export function learningLabs(lang: string) {
  const locale: Lang = lang === "en" || lang === "uz" ? lang : "ru";
  const c = homeEditorial[locale];
  const { heading, exams, research } = names[locale];
  const tools = [
    {
      title: c.cases,
      href: "https://psy-case-trainer.vercel.app",
      tag: c.casesTag,
      desc: c.casesDesc,
      kind: "cases",
    },
    {
      title: "StatLab",
      href: "https://psy-stat-lab.vercel.app",
      tag: c.statsTag,
      desc: c.statsDesc,
      kind: "stats",
    },
    {
      title: exams,
      href: "https://gosy-vak-trainer.vercel.app",
      kind: "exams",
    },
    {
      title: research,
      href: "https://research-constructor.vercel.app",
      kind: "research",
    },
  ];
  return { heading, tools };
}
