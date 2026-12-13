import {
  BookOpen,
  FlaskConical,
  Megaphone,
  GraduationCap,
  CalendarDays,
  Users,
  Lightbulb,
  Flag,
} from "lucide-react";

const symbols: Record<string, { Icon: typeof BookOpen; mark: string }> = {
  Анонсы: { Icon: Megaphone, mark: "↗" },
  "Научная деятельность": { Icon: FlaskConical, mark: "Ψ" },
  "Учебные материалы": { Icon: GraduationCap, mark: "Aa" },
  Психопросвещение: { Icon: Lightbulb, mark: "?" },
  Возможности: { Icon: Flag, mark: "↗" },
  Итоги: { Icon: BookOpen, mark: "∑" },
  "Памятные даты": { Icon: CalendarDays, mark: "¶" },
  "О секторе": { Icon: Users, mark: "Ψ" },
};

export function BauhausCover({
  rubric,
  label,
}: {
  rubric: string;
  label: string;
}) {
  const { Icon, mark } = symbols[rubric] ?? { Icon: BookOpen, mark: "Ψ" };
  return (
    <div className="post-cover">
      <span className="post-cover-label">
        <Icon size={22} aria-hidden="true" />
        {label}
      </span>
      <span className="post-cover-mark" aria-hidden="true">
        {mark}
      </span>
    </div>
  );
}
