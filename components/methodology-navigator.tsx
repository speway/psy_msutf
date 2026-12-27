"use client";

import { useState } from "react";
import { BookPlus, Check } from "lucide-react";

const STORAGE_KEY = "psy-msutf-bibliography-v1";
const SYNC_EVENT = "psy-msutf-bib-sync";

interface MethodEntry {
  id: string;
  name: string;
  domain: "anxiety" | "stress" | "personality" | "cognitive";
  adaptation: string;
  items: string;
  time: string;
  scales: string;
  gost: string;
  apa: string;
}

const METHODS: MethodEntry[] = [
  {
    id: "stai",
    name: "Шкала тревожности Спилбергера — Ханина (STAI)",
    domain: "anxiety",
    adaptation: "Ю. Л. Ханин (1976)",
    items: "40 пунктов",
    time: "7–10 мин",
    scales: "Ситуативная (реактивная) и личностная тревожность",
    gost: "Ханин, Ю. Л. Краткое руководство к применению шкалы реактивной и личностной тревожности Ч. Д. Спилбергера / Ю. Л. Ханин. — Ленинград : ЛНИИТЕК, 1976. — 18 с.",
    apa: "Khanin, Yu. L. (1976). Brief manual for the Spielberger State-Trait Anxiety Inventory. LNIITEK.",
  },
  {
    id: "bdi2",
    name: "Опросник депрессии Бека (BDI / BDI-II)",
    domain: "anxiety",
    adaptation: "Н. В. Тарабрина (2001)",
    items: "21 пункт",
    time: "5–10 мин",
    scales: "Когнитивно-аффективная и соматическая субшкалы депрессии",
    gost: "Тарабрина, Н. В. Практикум по психологии посттравматического стресса / Н. В. Тарабрина. — Санкт-Петербург : Питер, 2001. — 272 с.",
    apa: "Tarabrina, N. V. (2001). Practicum on the psychology of post-traumatic stress. Piter.",
  },
  {
    id: "hads",
    name: "Госпитальная шкала тревоги и депрессии (HADS)",
    domain: "anxiety",
    adaptation: "А. В. Андрющенко и др. (2003)",
    items: "14 пунктов",
    time: "3–5 мин",
    scales: "Тревога (HADS-A) и депрессия (HADS-D) без соматических симптомов",
    gost: "Андрющенко, А. В. Сравнительная оценка шкал CES-D, BDI и HADS(d) в диагностике депрессий в общемедицинской практике / А. В. Андрющенко, М. Ю. Дробижев, А. В. Добровольский // Журнал неврологии и психиатрии им. С. С. Корсакова. — 2003. — Т. 103, № 5. — С. 11–18.",
    apa: "Andryushchenko, A. V., Drobizhev, M. Yu., & Dobrovolsky, A. V. (2003). Comparative evaluation of CES-D, BDI, and HADS(d) in general medical practice. Korsakov Journal of Neurology and Psychiatry, 103(5), 11–18.",
  },
  {
    id: "dass21",
    name: "Шкала депрессии, тревоги и стресса (DASS-21)",
    domain: "anxiety",
    adaptation: "А. А. Золотарёва (2021)",
    items: "21 пункт",
    time: "5 мин",
    scales: "Депрессия, тревога, стресс (три согласованные субшкалы)",
    gost: "Золотарёва, А. А. Психометрические свойства русскоязычной версии шкалы депрессии, тревоги и стресса (DASS-21) / А. А. Золотарёва // Консультативная психология и психотерапия. — 2021. — Т. 29, № 3. — С. 87–102.",
    apa: "Zolotareva, A. A. (2021). Psychometric properties of the Russian version of the Depression Anxiety Stress Scales (DASS-21). Counseling Psychology and Psychotherapy, 29(3), 87–102.",
  },
  {
    id: "mbi",
    name: "Опросник профессионального выгорания (MBI)",
    domain: "stress",
    adaptation: "Н. Е. Водопьянова, Е. С. Старченкова (2008)",
    items: "22 пункта",
    time: "7 мин",
    scales: "Эмоциональное истощение, деперсонализация, редукция достижений",
    gost: "Водопьянова, Н. Е. Синдром выгорания: диагностика и профилактика / Н. Е. Водопьянова, Е. С. Старченкова. — 2-е изд. — Санкт-Петербург : Питер, 2008. — 336 с.",
    apa: "Vodopyanova, N. E., & Starchenkova, E. S. (2008). Burnout syndrome: Diagnostics and prevention (2nd ed.). Piter.",
  },
  {
    id: "pss10",
    name: "Шкала воспринимаемого стресса (PSS-10)",
    domain: "stress",
    adaptation: "В. А. Абабков и др. (2016)",
    items: "10 пунктов",
    time: "3 мин",
    scales: "Перенапряжение и противодействие стрессу",
    gost: "Абабков, В. А. Валидизация русскоязычной версии опросника «Шкала воспринимаемого стресса-10» / В. А. Абабков, К. Барышникова, О. В. Воронцова-Венгер [и др.] // Вестник Санкт-Петербургского университета. Серия 16. Психология. Педагогика. — 2016. — Вып. 2. — С. 6–15.",
    apa: "Ababkov, V. A., Baryshnikova, K., Vorontsova-Wenger, O. V., et al. (2016). Validation of the Russian version of the Perceived Stress Scale-10. Vestnik of Saint Petersburg University. Psychology and Education, (2), 6–15.",
  },
  {
    id: "wcq",
    name: "Опросник способов совладания (WCQ Лазаруса)",
    domain: "stress",
    adaptation: "Т. Л. Крюкова, Е. В. Куфтяк (2007)",
    items: "50 пунктов",
    time: "12–15 мин",
    scales: "8 копинг-стратегий (планирование, поиск поддержки, избегание и др.)",
    gost: "Крюкова, Т. Л. Опросник способов совладания (адаптация методики WCQ) / Т. Л. Крюкова, Е. В. Куфтяк // Журнал практического психолога. — 2007. — № 3. — С. 93–112.",
    apa: "Kryukova, T. L., & Kuftyak, E. V. (2007). Ways of Coping Questionnaire (Russian adaptation of WCQ). Journal of Practical Psychologist, (3), 93–112.",
  },
  {
    id: "hardiness",
    name: "Тест жизнестойкости С. Мадди",
    domain: "personality",
    adaptation: "Д. А. Леонтьев, Е. И. Рассказова (2006)",
    items: "45 пунктов",
    time: "10 мин",
    scales: "Вовлечённость, контроль, принятие риска, общий индекс",
    gost: "Леонтьев, Д. А. Тест жизнестойкости / Д. А. Леонтьев, Е. И. Рассказова. — Москва : Смысл, 2006. — 63 с.",
    apa: "Leontiev, D. A., & Rasskazova, E. I. (2006). Hardiness Test. Smysl.",
  },
  {
    id: "lss",
    name: "Тест смысложизненных ориентаций (СЖО)",
    domain: "personality",
    adaptation: "Д. А. Леонтьев (2000)",
    items: "20 пар утверждений",
    time: "7 мин",
    scales: "Цели, процесс, результат, локус контроля — Я и Жизнь",
    gost: "Леонтьев, Д. А. Тест смысложизненных ориентаций (СЖО) / Д. А. Леонтьев. — 2-е изд. — Москва : Смысл, 2000. — 18 с.",
    apa: "Leontiev, D. A. (2000). Purpose-in-Life Test (PIL Russian adaptation, 2nd ed.). Smysl.",
  },
  {
    id: "rosenberg",
    name: "Шкала самоуважения М. Розенберга (RSES)",
    domain: "personality",
    adaptation: "А. А. Золотарёва (2020) / А. М. Прихожан",
    items: "10 пунктов",
    time: "3 мин",
    scales: "Глобальная самооценка (одномерная шкала)",
    gost: "Золотарёва, А. А. Валидность и надёжность русскоязычной версии шкалы самоуважения М. Розенберга / А. А. Золотарёва // Вестник Омского университета. Серия «Психология». — 2020. — № 2. — С. 52–57.",
    apa: "Zolotareva, A. A. (2020). Validity and reliability of the Russian version of the Rosenberg Self-Esteem Scale. Herald of Omsk University. Series Psychology, (2), 52–57.",
  },
  {
    id: "tipi",
    name: "Краткий опросник Большой пятёрки (TIPI-RU)",
    domain: "personality",
    adaptation: "А. С. Сергеева, Б. А. Кириллов, А. Ф. Джумагулова (2016)",
    items: "10 пунктов",
    time: "2 мин",
    scales: "Экстраверсия, доброжелательность, добросовестность, стабильность, открытость",
    gost: "Сергеева, А. С. Перевод и адаптация краткого пятифакторного опросника личности (TIPI-RU) / А. С. Сергеева, Б. А. Кириллов, А. Ф. Джумагулова // Психологические исследования. — 2016. — Т. 9, № 45. — С. 5.",
    apa: "Sergeeva, A. S., Kirillov, B. A., & Dzhumagulova, A. F. (2016). Translation and adaptation of the Ten-Item Personality Inventory (TIPI-RU). Psychological Studies, 9(45), 5.",
  },
  {
    id: "raven",
    name: "Стандартные прогрессивные матрицы Дж. Равена (SPM)",
    domain: "cognitive",
    adaptation: "Н. А. Батурин, С. А. Курганский (стандартизация)",
    items: "60 матриц",
    time: "30–45 мин",
    scales: "Невербальный флюидный интеллект (серии A–E)",
    gost: "Равен, Дж. К. Стандартные прогрессивные матрицы : руководство / Дж. К. Равен, Дж. Х. Курт, Дж. Равен. — Москва : Когито-Центр, 2012. — 144 с.",
    apa: "Raven, J. C., Court, J. H., & Raven, J. (2012). Standard Progressive Matrices manual. Kogito-Center.",
  },
];

const DOMAINS = [
  ["all", "Все методики (12)"],
  ["anxiety", "Тревога и депрессия"],
  ["stress", "Стресс и выгорание"],
  ["personality", "Личность и смыслы"],
  ["cognitive", "Интеллект"],
] as const;

export function MethodologyNavigator() {
  const [domain, setDomain] = useState<(typeof DOMAINS)[number][0]>("all");
  const [addedIds, setAddedIds] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  const list = domain === "all" ? METHODS : METHODS.filter((m) => m.domain === domain);

  function addToBibliography(m: MethodEntry) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const current = raw ? JSON.parse(raw) : [];
      const arr = Array.isArray(current) ? current : [];
      if (!arr.some((x: { gost?: string }) => x?.gost === m.gost)) {
        arr.push({ id: `method-${m.id}`, gost: m.gost, apa: m.apa });
        arr.sort((a: { gost: string }, b: { gost: string }) => a.gost.localeCompare(b.gost, "ru"));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
      }
      window.dispatchEvent(new Event(SYNC_EVENT));
      setAddedIds((prev) => (prev.includes(m.id) ? prev : [...prev, m.id]));
      setStatus(`Источник «${m.name}» добавлен в ваш список литературы выше (ГОСТ + APA 7).`);
    } catch {
      setStatus("Не удалось сохранить источник в браузере.");
    }
  }

  return (
    <section id="methods-catalog" className="citation-section" aria-labelledby="methods-nav-title">
      <div className="container">
        <div className="citation-card">
          <div className="editorial-eyebrow">
            <span className="editorial-rule" />
            Навигатор методик · для курсовой и ВКР
          </div>
          <h2 id="methods-nav-title">Проверенные психодиагностические шкалы с русскоязычной адаптацией</h2>
          <p className="citation-lead">
            Подберите методику под исследуемый конструкт и в один клик добавьте её первоисточник прямо в ваш
            список литературы (ГОСТ и APA 7) в конструкторе выше.
          </p>

          <div className="citation-kinds" role="group" aria-label="Фильтр по области">
            {DOMAINS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={domain === id}
                onClick={() => setDomain(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="methods-nav-grid">
            {list.map((m) => {
              const added = addedIds.includes(m.id);
              return (
                <article key={m.id} className="method-nav-card">
                  <div className="method-nav-meta">
                    <span>{m.items}</span>
                    <span>{m.time}</span>
                  </div>
                  <h3>{m.name}</h3>
                  <p className="method-nav-scales">{m.scales}</p>
                  <small>Адаптация: {m.adaptation}</small>
                  <button
                    type="button"
                    className="citation-chip"
                    onClick={() => addToBibliography(m)}
                  >
                    {added ? <Check size={15} aria-hidden="true" /> : <BookPlus size={15} aria-hidden="true" />}
                    {added ? "Добавлено в список литературы" : "В список литературы (ГОСТ)"}
                  </button>
                </article>
              );
            })}
          </div>

          <p role="status" aria-live="polite" className="citation-status">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
