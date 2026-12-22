"use client";

import { useOptimistic, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n";
import { ElasticToggle } from "@/components/elastic-toggle";

export function LanguageToggle({
  lang,
  label,
  className = "",
}: {
  lang: Locale;
  label: string;
  className?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [selectedLocale, setSelectedLocale] = useOptimistic(lang);

  function switchLanguage(english: boolean) {
    if (pending) return;
    const next: Locale = english ? "en" : "pt";
    const segments = pathname.split("/");
    let nextPath = `/${next}`;
    if (segments[1] === "pt" || segments[1] === "en") {
      segments[1] = next;
      nextPath = segments.join("/");
    }
    // Keep the current search (ticket number, filters) and section when translating.
    const destination = `${nextPath}${window.location.search}${window.location.hash}`;

    startTransition(() => {
      setSelectedLocale(next);
      router.push(destination, { scroll: false });
    });
  }

  return (
    <ElasticToggle
      checked={selectedLocale === "en"}
      onChange={switchLanguage}
      label={`${label}: English`}
      title={`${label}: Português (Brasil) / English`}
      left={<span lang="pt-BR">PT-BR</span>}
      right={<span lang="en">EN</span>}
      disabled={pending}
      busy={pending}
      className={className}
    />
  );
}
