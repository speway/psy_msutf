"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Send } from "lucide-react";
import { useState, useEffect, useCallback, useRef } from "react";
import { ScrollToTop } from "./scroll-to-top";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { LanguageSwitcher } from "@/components/language-switcher";
import { getTranslations, localizeHref, useLangFromPath } from "@/lib/i18n";

const NAV_ITEMS_BASE = [
  { href: "/", key: "home" },
  { href: "/publications", key: "publications" },
  { href: "/glossary", key: "glossary" },
  { href: "/roadmap", key: "roadmap" },
  { href: "/disciplines", key: "disciplines" },
  { href: "/archive", key: "archive" },
  { href: "/contacts", key: "contacts" },
] as const;

export function SiteHeader() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const lang = useLangFromPath(pathname);
  const t = getTranslations(lang);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const NAV_ITEMS = NAV_ITEMS_BASE.map((item) => ({
    ...item,
    href: localizeHref(item.href, lang),
    label: t.nav[item.key],
  }));

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const menu = menuRef.current!;
    const burger = burgerRef.current!;
    const background = document.querySelectorAll<HTMLElement>("main, footer");
    background.forEach((area) => {
      area.inert = true;
    });
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menu.inert = false;
    menu.querySelector("a")?.focus({ preventScroll: true });

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMobileMenu();
      } else if (event.key === "Tab") {
        const controls = [
          burger,
          ...menu.querySelectorAll<HTMLElement>("a, button"),
        ];
        const index = controls.indexOf(document.activeElement as HTMLElement);
        if (
          index < 0 ||
          (event.shiftKey ? index === 0 : index === controls.length - 1)
        ) {
          event.preventDefault();
          controls[event.shiftKey ? controls.length - 1 : 0].focus();
        }
      }
    }

    const desktop = window.matchMedia("(min-width: 1120px)");
    desktop.addEventListener("change", closeMobileMenu);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", closeMobileMenu);
    return () => {
      background.forEach((area) => {
        area.inert = false;
      });
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", closeMobileMenu);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", closeMobileMenu);
      menu.inert = true;
      burger.focus({ preventScroll: true });
    };
  }, [isMobileMenuOpen, closeMobileMenu]);

  function current(href: string) {
    if (pathname === href) return "page";
    if (
      href === localizeHref("/publications", lang) &&
      pathname.startsWith(`/${lang}/posts/`)
    )
      return "location";
    if (
      href === localizeHref("/archive", lang) &&
      /^\/(ru|en|uz)\/(history|people|hymn|projects|timeline|department)$/.test(
        pathname
      )
    )
      return "location";
    return undefined;
  }

  return (
    <>
      <header className="site-header sticky top-0 z-50 w-full h-[72px]">
        <div className="container site-header-inner h-full flex items-center justify-between gap-3">
          <Link
            href={localizeHref("/", lang)}
            onClick={closeMobileMenu}
            aria-current={
              pathname === localizeHref("/", lang) ? "page" : undefined
            }
            className="brand-lockup flex min-w-0 items-center gap-3 shrink no-underline"
          >
            <div className="brand-mark" aria-hidden="true">
              <span>Ψ</span>
            </div>
            <div className="brand-copy flex flex-col">
              <span className="brand-title">{t.nav.shortTitle}</span>
              <span className="brand-subtitle">{t.nav.subtitle}</span>
            </div>
          </Link>

          <nav
            aria-label={t.nav.menu}
            className="site-nav hidden xl:flex items-center justify-center flex-1 gap-1"
          >
            {NAV_ITEMS.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                className="nav-link"
              >
                {link.label}
                {current(link.href) && (
                  <motion.span
                    aria-hidden="true"
                    className="nav-indicator"
                    layoutId="desktop-current"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden xl:flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeSwitcher />
              <a
                href="https://t.me/psy_msutf"
                target="_blank"
                rel="noopener noreferrer"
                className="telegram-chip"
              >
                <Send size={17} aria-hidden="true" />
                {t.nav.telegram}
              </a>
            </div>
            {!isMobileMenuOpen && <ScrollToTop />}
            <button
              ref={burgerRef}
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className="mobile-menu-trigger xl:hidden flex h-12 w-12 items-center justify-center"
              aria-label={
                lang === "en"
                  ? isMobileMenuOpen
                    ? "Close menu"
                    : "Open menu"
                  : lang === "uz"
                    ? isMobileMenuOpen
                      ? "Menyuni yopish"
                      : "Menyuni ochish"
                    : isMobileMenuOpen
                      ? "Закрыть меню"
                      : "Открыть меню"
              }
              aria-expanded={isMobileMenuOpen}
              aria-controls={isMobileMenuOpen ? "mobile-menu" : undefined}
            >
              <div className="relative size-5">
                <Menu
                  className={`absolute inset-0 size-5 transition-all duration-200 motion-reduce:transition-none ${
                    isMobileMenuOpen
                      ? "opacity-0 rotate-90 scale-75"
                      : "opacity-100 rotate-0 scale-100"
                  }`}
                  aria-hidden="true"
                />
                <X
                  className={`absolute inset-0 size-5 transition-all duration-200 motion-reduce:transition-none ${
                    isMobileMenuOpen
                      ? "opacity-100 rotate-0 scale-100"
                      : "opacity-0 -rotate-90 scale-75"
                  }`}
                  aria-hidden="true"
                />
              </div>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence initial={false}>
        {isMobileMenuOpen && (
          <div key="drawer">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="site-mobile-overlay fixed inset-0 top-[72px] z-[990] xl:hidden"
              onClick={closeMobileMenu}
              aria-hidden="true"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              id="mobile-menu"
              ref={menuRef}
              role="navigation"
              aria-label={t.nav.menu}
              className="site-mobile-menu fixed right-0 top-[72px] bottom-0 z-[999] overflow-y-auto overscroll-contain xl:hidden"
            >
              <div className="drawer-links">
                {NAV_ITEMS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMobileMenu}
                    aria-current={current(link.href)}
                    className={`flex items-center px-4 min-h-[48px] text-sm font-bold rounded-[6px] transition-all duration-150 ${
                      current(link.href)
                        ? "bg-accent/20 text-foreground"
                        : "text-muted-foreground hover:bg-accent/10 hover:text-foreground"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="drawer-controls">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <LanguageSwitcher compact onClose={closeMobileMenu} />
                  </div>
                  <ThemeSwitcher compact />
                  <a
                    href="https://t.me/psy_msutf"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeMobileMenu}
                    className="flex items-center gap-2 px-4 min-h-[48px] text-sm font-bold text-bauhaus-ochre rounded-[6px] hover:bg-accent/10 transition-colors duration-150"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    {t.nav.telegram}
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
