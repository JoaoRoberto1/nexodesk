"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import { features, ticketsEnabled } from "@/lib/features";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";

export function Nav({
  dict,
  lang,
  logo,
}: {
  dict: Dict;
  lang: Locale;
  logo: string | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const links = [
    { href: `/${lang}`, label: dict.nav.home },
    ...(ticketsEnabled
      ? [{ href: `/${lang}/new/ticket`, label: dict.nav.openTicket }]
      : []),
    ...(features.complaintsEnabled
      ? [{ href: `/${lang}/new/complaint`, label: dict.nav.sendComplaint }]
      : []),
    { href: `/${lang}/track`, label: dict.nav.track },
    { href: `/${lang}/admin`, label: dict.nav.admin },
  ];

  const isActive = (href: string) => {
    if (href === `/${lang}`) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const linkClass = (href: string) =>
    `px-2 py-2 text-sm font-medium rounded-md transition-colors ${
      isActive(href)
        ? "bg-accent/10 text-accent ring-1 ring-inset ring-accent/25"
        : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:text-zinc-50 dark:hover:bg-zinc-900"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <nav className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8 xl:flex-nowrap">
        <Link
          href={`/${lang}`}
          className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          {logo ? (
            <span className="relative block h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-zinc-100 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-800">
              <Image
                src={logo}
                alt={dict.appName}
                fill
                sizes="32px"
                className="object-contain"
              />
            </span>
          ) : (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm text-accent-foreground">
              {dict.appName.charAt(0)}
            </span>
          )}
          {dict.appName}
        </Link>

        <div className="hidden items-center gap-1 xl:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
          <LanguageToggle lang={lang} label={dict.nav.language} className="ml-2" />
          <ThemeToggle labels={dict.nav.theme} className="ml-2" />
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <div className="hidden items-center gap-2 sm:flex">
            <LanguageToggle lang={lang} label={dict.nav.language} />
            <ThemeToggle labels={dict.nav.theme} />
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-md border border-zinc-200 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300"
            aria-label="Menu"
            aria-expanded={open}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="1.8"
              stroke="currentColor"
            >
              {open ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 7h16M4 12h16M4 17h16"
                />
              )}
            </svg>
          </button>
        </div>
        <div className="flex w-full items-center justify-end gap-2 sm:hidden">
          <LanguageToggle lang={lang} label={dict.nav.language} />
          <ThemeToggle labels={dict.nav.theme} />
        </div>
      </nav>

      {open && (
        <div className="border-t border-zinc-200 px-4 pb-4 pt-2 xl:hidden dark:border-zinc-800">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`${linkClass(link.href)} py-2.5`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
