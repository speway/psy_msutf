import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

interface InternalLinkCardProps {
  href: string;
  title: string;
  description: string;
  label?: string;
  icon?: LucideIcon;
}

export function InternalLinkCard({
  href,
  title,
  description,
  label = "Подробнее",
  icon: Icon,
}: InternalLinkCardProps) {
  return (
    <Link
      href={href}
      className="internal-link-card group block no-underline hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className="flex items-start gap-4">
        {Icon && (
          <div className="internal-link-card-icon w-10 h-10 flex items-center justify-center shrink-0 transition-colors">
            <Icon className="h-5 w-5" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="internal-link-card-title text-lg font-semibold tracking-wide transition-colors">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            {description}
          </p>
          <span className="internal-link-card-cta mt-3 inline-flex items-center gap-1.5 text-sm font-medium group-hover:gap-2.5 transition-all">
            {label}
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}
