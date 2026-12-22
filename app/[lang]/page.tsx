import Link from "next/link";
import { getDict, getLocale } from "@/lib/i18n";
import { features, ticketsEnabled } from "@/lib/features";
import { getSettings } from "@/lib/store";
import { MatriculaSearch } from "@/components/matricula-search";

function ArrowRight() {
  return (
    <svg aria-hidden="true" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export default async function HomePage() {
  const [dict, locale, settings] = await Promise.all([
    getDict(),
    getLocale(),
    getSettings(),
  ]);
  const portal = dict.home.portal;
  const services = [
    ...(features.itTicketsEnabled ? [portal.itService] : []),
    ...(features.maintenanceTicketsEnabled ? [portal.maintenanceService] : []),
  ];

  return (
    <div className="pb-4">
      <section aria-labelledby="portal-title" className="grid items-center gap-10 py-6 sm:py-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:py-14">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {portal.eyebrow}
          </p>
          <h1 id="portal-title" className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
            {portal.title}
            <span className="mt-1 block text-accent">{portal.titleAccent}</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-zinc-600 dark:text-zinc-300">
            {ticketsEnabled ? portal.description : portal.trackingDescription}
          </p>

          {services.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-zinc-600 dark:text-zinc-300">
              {services.map((service) => (
                <li key={service} className="flex items-center gap-2">
                  <svg aria-hidden="true" className="h-4 w-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
                  </svg>
                  {service}
                </li>
              ))}
            </ul>
          )}

          {ticketsEnabled && (
            <div className="mt-7">
              <Link href={`/${locale}/new/ticket`} className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/90">
                {dict.home.ticketTitle}
                <ArrowRight />
              </Link>
              <p className="mt-3 max-w-sm text-xs leading-5 text-zinc-500 dark:text-zinc-400">
                {portal.prepare}
              </p>
            </div>
          )}
        </div>

        <section aria-labelledby="quick-track-title" className="relative min-w-0 overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-accent" />
          <div aria-hidden="true" className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.5" cy="10.5" r="6.5" />
              <path strokeLinecap="round" d="m16 16 4.5 4.5M8 10.5h5m-5-3h3" />
            </svg>
          </div>
          <h2 id="quick-track-title" className="text-xl font-semibold tracking-tight text-foreground">
            {portal.trackHeading}
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
            {portal.trackDescription}
          </p>
          <div className="mt-6">
            <MatriculaSearch dict={dict} lang={locale} matriculaDigits={settings.matriculaDigits} />
          </div>
          <div className="mt-6 border-t border-border pt-4">
            <Link href={`/${locale}/track/ticket`} className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline">
              {portal.trackLink}
              <ArrowRight />
            </Link>
          </div>
        </section>
      </section>

      {ticketsEnabled && (
        <section aria-labelledby="how-it-works-title" className="border-y border-border py-7 sm:py-8">
          <h2 id="how-it-works-title" className="text-sm font-semibold text-foreground">
            {portal.howTitle}
          </h2>
          <ol className="mt-5 grid gap-6 sm:grid-cols-3 sm:gap-8">
            {portal.steps.map((step, index) => (
              <li key={step.title} className="flex items-start gap-3">
                <span aria-hidden="true" className="pt-0.5 font-mono text-sm font-medium text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {features.complaintsEnabled && (
        <section aria-labelledby="complaint-channel-title" className="mt-8 flex flex-col gap-6 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="max-w-md">
            <h2 id="complaint-channel-title" className="text-lg font-semibold text-foreground">{portal.complaintHeading}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">{portal.complaintDescription}</p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3">
            <Link href={`/${locale}/new/complaint`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-accent/10">
              {dict.home.complaintTitle}
              <ArrowRight />
            </Link>
            <Link href={`/${locale}/track/complaint`} className="inline-flex min-h-9 items-center gap-2 text-sm font-medium text-accent hover:underline">
              {portal.complaintTrackLink}
              <ArrowRight />
            </Link>
          </div>
        </section>
      )}

      <section aria-labelledby="support-team-title" className="mt-8 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="support-team-title" className="text-sm font-semibold text-foreground">{portal.adminHeading}</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{portal.adminDescription}</p>
        </div>
        <Link href={`/${locale}/admin`} className="inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-medium text-accent hover:underline">
          {portal.adminLink}
          <ArrowRight />
        </Link>
      </section>
    </div>
  );
}
