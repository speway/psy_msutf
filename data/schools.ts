export function local(lang: string, ru: string, en: string, uz: string) {
  return lang === "en" ? en : lang === "uz" ? uz : ru;
}
export const mapTitle = (lang: string) =>
  local(
    lang,
    "Карта психологических школ",
    "Map of psychological schools",
    "Psixologiya maktablari xaritasi"
  );
export function schools(lang: string) {
  const t = local.bind(null, lang);
  return [
    [
      t("Культурно-историческая", "Cultural-historical", "Madaniy-tarixiy"),
      t("Л. С. Выготский", "L. Vygotsky", "L. Vigotskiy"),
      t(
        "Речь, сначала обращённая к другому, становится средством управления собственными действиями.",
        "Speech addressed to others becomes a means of guiding one’s own actions.",
        "Boshqalarga qaratilgan nutq o‘z harakatlarini boshqarish vositasiga aylanadi."
      ),
      "Зона ближайшего развития",
    ],
    [
      t("Деятельностная", "Activity theory", "Faoliyat nazariyasi"),
      t("А. Н. Леонтьев", "A. Leontiev", "A. Leontyev"),
      t(
        "Мотив объясняет, ради чего человек действует. Цель задаёт результат отдельного действия.",
        "A motive explains why we act. A goal specifies the intended outcome of an action.",
        "Motiv inson nima uchun harakat qilishini tushuntiradi. Maqsad esa harakatning kutilgan natijasini belgilaydi."
      ),
      "Деятельность",
    ],
    [
      t("Нейропсихология", "Neuropsychology", "Neyropsixologiya"),
      t("А. Р. Лурия", "A. Luria", "A. Luriya"),
      t(
        "Чтение опирается на совместную работу нескольких отделов мозга. Каждый вносит свой вклад.",
        "Reading relies on several brain regions working together. Each makes a distinct contribution.",
        "O‘qishda miyaning bir necha sohasi birgalikda ishlaydi. Har biri o‘z vazifasini bajaradi."
      ),
      "Нейропластичность",
    ],
    [
      t("Когнитивная", "Cognitive", "Kognitiv"),
      t(
        "У. Найссер · Ж. Пиаже",
        "U. Neisser · J. Piaget",
        "U. Naysser · J. Piaje"
      ),
      t(
        "Как прежний опыт направляет внимание? Когнитивные схемы помогают отбирать и толковать сведения.",
        "How does experience guide attention? Cognitive schemas help us select and interpret information.",
        "Tajriba diqqatni qanday yo‘naltiradi? Kognitiv sxemalar axborotni tanlash va talqin qilishga yordam beradi."
      ),
      "Внимание",
    ],
    [
      t("Гештальтпсихология", "Gestalt psychology", "Geshtalt psixologiyasi"),
      t(
        "М. Вертгеймер · В. Кёлер",
        "M. Wertheimer · W. Köhler",
        "M. Vertgeymer · V. Kyoler"
      ),
      t(
        "Расстояние между точками меняет то, что мы видим в их расположении — строки или столбцы.",
        "Spacing determines whether a field of dots appears as rows or columns.",
        "Nuqtalar orasidagi masofa ularni qator yoki ustun sifatida ko‘rishimizga ta’sir qiladi."
      ),
      "Гештальт",
    ],
    [
      t("Бихевиоризм", "Behaviourism", "Bixeviorizm"),
      t(
        "Дж. Уотсон · Б. Скиннер",
        "J. Watson · B. Skinner",
        "J. Uotson · B. Skinner"
      ),
      t(
        "В оперантном научении подкрепление повышает вероятность повторения действия.",
        "In operant learning, reinforcement increases the likelihood of an action recurring.",
        "Operant o‘rganishda mustahkamlash harakatning takrorlanish ehtimolini oshiradi."
      ),
      "Подкрепление",
    ],
    [
      t("Психоанализ", "Psychoanalysis", "Psixoanaliz"),
      t("З. Фрейд", "S. Freud", "Z. Freyd"),
      t(
        "Фрейд связывал вытеснение с тем, как внутренний конфликт остаётся вне сознания.",
        "Freud used repression to explain how an inner conflict can remain outside awareness.",
        "Freyd ichki ziddiyatning anglanmay qolishini siqib chiqarish bilan izohlagan."
      ),
      "Вытеснение",
    ],
    [
      t("Гуманистическая", "Humanistic", "Gumanistik"),
      t(
        "К. Роджерс · А. Маслоу",
        "C. Rogers · A. Maslow",
        "K. Rojers · A. Maslou"
      ),
      t(
        "Роджерс изучал, как переживания человека согласуются с его представлением о себе.",
        "Rogers studied how personal experience fits with one’s sense of self.",
        "Rojers inson kechinmalari uning o‘zi haqidagi tasavvuriga qanday mos kelishini o‘rgangan."
      ),
      "Личность",
    ],
  ].map(([name, authors, concept, term]) => ({ name, authors, concept, term }));
}
