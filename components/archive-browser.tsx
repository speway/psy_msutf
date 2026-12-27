"use client";

import { useState, useMemo } from "react";
import { InternalLinkCard } from "./internal-link-card";
import {
  ScrollText,
  Music,
  MapPin,
  Users,
  BookMarked,
  FlaskConical,
} from "lucide-react";

const ARCHIVE_ICONS = [
  ScrollText,
  MapPin,
  Music,
  BookMarked,
  FlaskConical,
  Users,
] as const;

interface ArchiveItem {
  title: string;
  description: string;
}

interface ArchiveBrowserProps {
  items: ArchiveItem[];
  hrefs: string[];
  lang: string;
  label: string;
}

export function ArchiveBrowser({
  items,
  hrefs,
  lang,
  label,
}: ArchiveBrowserProps) {
  const [sortOrder, setSortOrder] = useState<"default" | "az" | "za">(
    "default"
  );

  const sortedItems = useMemo(() => {
    const indexed = items.map((item, i) => ({ item, index: i }));
    if (sortOrder === "default") return indexed;
    const collator = new Intl.Collator(lang);
    return indexed.sort(
      (a, b) =>
        collator.compare(a.item.title, b.item.title) *
        (sortOrder === "az" ? 1 : -1)
    );
  }, [items, sortOrder, lang]);

  const [sort, initial] =
    lang === "en"
      ? ["Sort by", "Default order"]
      : lang === "uz"
        ? ["Saralash", "Asl tartib"]
        : ["Сортировка", "По умолчанию"];
  return (
    <div>
      <div className="flex items-center justify-end mb-6">
        <label className="flex flex-wrap items-center gap-3 text-sm">
          {sort}
          <select
            value={sortOrder}
            onChange={(e) =>
              setSortOrder(e.target.value as "default" | "az" | "za")
            }
            className="bauhaus-native-select"
            aria-label={sort}
          >
            <option value="default">{initial}</option>
            <option value="az">{lang === "ru" ? "А—Я" : "A–Z"}</option>
            <option value="za">{lang === "ru" ? "Я—А" : "Z–A"}</option>
          </select>
        </label>
      </div>

      <div className="archive-directory">
        {sortedItems.map(({ item, index }, position) => (
          <InternalLinkCard
            index={position}
            key={item.title}
            href={hrefs[index]}
            title={item.title}
            description={item.description}
            icon={ARCHIVE_ICONS[index]}
            label={label}
          />
        ))}
      </div>
    </div>
  );
}
