import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import { NewsletterForm } from "@/components/NewsletterForm";
import { fetchBusinessHours, fetchSiteSettings } from "@/lib/api";
import type { BusinessHours, SiteSettings } from "@/lib/content";
import { DAY_NAMES, formatTime } from "@/lib/format";
import { navItems } from "@/lib/navigation";

/* ── Social links — single source of truth ─────────────────────────── */

/**
 * Social links shared by the footer AND the mobile drawer (PublicLayout).
 * CMS-configured values override these branded fallbacks — see the
 * `socials` mapping in <Footer>.
 */
export const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/crumbandconfetti" },
  { label: "Facebook", href: "https://facebook.com/crumbandconfetti" },
  { label: "TikTok", href: "https://tiktok.com/@crumbandconfetti" },
] as const;

/** Inline brand wordmarks — real logos instead of Material-icon stand-ins. */
export function SocialWordmark({ label }: { label: string }) {
  switch (label) {
    case "Instagram":
      return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.72 3.72 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16M12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Z" />
          <path d="M12 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84Zm0 10.15A4 4 0 1 1 16 12a4 4 0 0 1-4 4Z" />
          <circle cx="18.41" cy="5.59" r="1.44" />
        </svg>
      );
    case "Facebook":
      return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07Z" />
        </svg>
      );
    case "TikTok":
      return (
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M17.53 0h-3.9v16.28a3.43 3.43 0 1 1-3.43-3.43c.27 0 .54.03.79.1V9a7.36 7.36 0 1 0 6.54 7.32V7.66a9.02 9.02 0 0 0 5.1 1.59V5.35A5.37 5.37 0 0 1 17.53 0Z" />
        </svg>
      );
    default:
      return null;
  }
}

/* ── Sprinkles — a real brand moment, not five static dots ─────────── */

type SprinkleVariant = "sprinkle" | "star" | "dot";

/** Scattered asymmetrically across the canvas edges (clipped by the footer). */
const SPRINKLES: Array<{
  left: string;
  top: string;
  size: number;
  rotate: number;
  variant: SprinkleVariant;
  color: string;
  delay: number;
}> = [
  { left: "-1.5%", top: "17%", size: 26, rotate: -18, variant: "sprinkle", color: "var(--color-primary-container)", delay: 0 },
  { left: "4%", top: "58%", size: 14, rotate: 32, variant: "star", color: "var(--color-secondary-container)", delay: 0.5 },
  { left: "9%", top: "7%", size: 18, rotate: 8, variant: "dot", color: "var(--color-tertiary-container)", delay: 1 },
  { left: "30%", top: "-2%", size: 20, rotate: -26, variant: "sprinkle", color: "var(--color-secondary-container)", delay: 1.4 },
  { left: "57%", top: "4%", size: 12, rotate: 14, variant: "dot", color: "var(--color-primary-container)", delay: 1.8 },
  { left: "84%", top: "-1%", size: 34, rotate: -12, variant: "star", color: "var(--color-primary-container)", delay: 2.2 },
  { left: "95%", top: "24%", size: 16, rotate: 40, variant: "sprinkle", color: "var(--color-tertiary-container)", delay: 2.6 },
  { left: "91%", top: "54%", size: 26, rotate: -30, variant: "dot", color: "var(--color-secondary-container)", delay: 3 },
  { left: "6%", top: "87%", size: 18, rotate: 18, variant: "star", color: "var(--color-tertiary-container)", delay: 3.4 },
  { left: "93%", top: "88%", size: 22, rotate: -14, variant: "sprinkle", color: "var(--color-primary-container)", delay: 3.8 },
];

function SprinkleShape({ variant, color }: { variant: SprinkleVariant; color: string }) {
  if (variant === "star") {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full" fill={color} aria-hidden="true">
        <path d="M12 1.5 14.6 9h7.9l-6.4 4.7 2.5 7.8-6.6-4.8-6.6 4.8 2.5-7.8L1.5 9h7.9L12 1.5Z" />
      </svg>
    );
  }
  if (variant === "dot") {
    return <span className="block h-full w-full rounded-full" style={{ background: color }} />;
  }
  // Classic sprinkle — a capsule with rounded ends.
  return <span className="block h-full w-[45%] rounded-full" style={{ background: color }} />;
}

/** Three layers: position → float animation → static rotation. */
function FloatingSprinkles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPRINKLES.map((s, i) => (
        <span key={i} className="absolute" style={{ left: s.left, top: s.top, width: s.size, height: s.size }}>
          <span className="footer-float block h-full w-full" style={{ animationDelay: `${s.delay}s` }}>
            <span className="block h-full w-full" style={{ transform: `rotate(${s.rotate}deg)` }}>
              <SprinkleShape variant={s.variant} color={s.color} />
            </span>
          </span>
        </span>
      ))}
    </div>
  );
}

/* ── Marquee — infinite brand strip (static under reduced motion) ──── */

const MARQUEE_WORDS = ["Fresh baked daily", "Book a table", "See you soon", "Sweetness guaranteed"];
const MARQUEE_REPEATS = 4; // must be even — the loop translates -50%

function FooterMarquee() {
  const reduce = useReducedMotion();
  const items = Array.from({ length: MARQUEE_REPEATS * MARQUEE_WORDS.length }, (_, i) => MARQUEE_WORDS[i % MARQUEE_WORDS.length]);

  return (
    <div
      aria-hidden={reduce ? undefined : "true"}
      className="relative mt-10 flex items-center overflow-hidden border-y border-white/10 py-4 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
    >
      {reduce ? (
        <p className="px-margin-mobile font-headline-md text-headline-md uppercase text-background-cream/80 md:px-margin-desktop">
          Fresh baked daily · Book a table · See you soon
        </p>
      ) : (
        <div className="footer-marquee-track flex shrink-0 items-center gap-10 pr-10">
          {items.map((word, i) => (
            <span key={i} className="flex shrink-0 items-center gap-10">
              <span
                className={cn(
                  "whitespace-nowrap font-headline-md text-headline-md uppercase md:font-headline-lg md:text-headline-lg",
                  i % 2 === 0 ? "text-primary-container" : "text-secondary-container"
                )}
              >
                {word}
              </span>
              <span className="h-2.5 w-2.5 shrink-0">
                <SprinkleShape variant="dot" color="var(--color-tertiary-container)" />
              </span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── Hours — full week on desktop; "today + 3 upcoming" on mobile ──── */

/** Mobile days shown before the expand toggle (today + 3 upcoming). */
const MOBILE_PREVIEW_DAYS = 4;

function HourRow({ h, isToday, divided }: { h: BusinessHours; isToday: boolean; divided?: boolean }) {
  return (
    <li
      className={cn(
        "grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-2 font-body-sm",
        divided && "border-b border-white/5",
        isToday ? "font-bold text-background-cream" : "text-background-cream/70"
      )}
    >
      <span className="flex items-center gap-2">
        {isToday && <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-success-mint" />}
        {DAY_NAMES[h.day_of_week]}
        {isToday && <span className="sr-only"> (today)</span>}
      </span>
      <span className="whitespace-nowrap text-right tabular-nums">
        {h.is_closed ? "Closed" : `${formatTime(h.open_time)} – ${formatTime(h.close_time)}`}
      </span>
    </li>
  );
}

function FooterHours({ hours }: { hours: BusinessHours[] }) {
  const [expanded, setExpanded] = useState(false);
  const today = new Date().getDay();

  // Skeleton guard: reserves space so the layout doesn't pop when data lands.
  if (hours.length === 0) {
    return (
      <div className="space-y-3" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-4 w-full max-w-[220px] motion-safe:animate-pulse rounded bg-white/10" />
        ))}
        <span className="sr-only">Loading opening hours</span>
      </div>
    );
  }

  // Rotate the week so "today" leads on mobile, then wrap around the week.
  const upcomingFirst = [...hours].sort(
    (a, b) => ((a.day_of_week - today + 7) % 7) - ((b.day_of_week - today + 7) % 7)
  );
  const visibleMobile = expanded ? upcomingFirst : upcomingFirst.slice(0, MOBILE_PREVIEW_DAYS);

  return (
    <div>
      {/* Mobile: today first + 3 upcoming days, expandable */}
      <ul className="md:hidden">
        {visibleMobile.map((h) => (
          <HourRow key={h.day_of_week} h={h} isToday={h.day_of_week === today} divided />
        ))}
      </ul>
      {upcomingFirst.length > MOBILE_PREVIEW_DAYS && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-1 inline-flex items-center gap-1 rounded px-1 py-1 font-label-bold text-label-bold text-primary-container transition-colors hover:text-secondary-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container md:hidden"
        >
          {expanded ? "Show fewer days" : `See all ${upcomingFirst.length} days`}
          <Icon name={expanded ? "expand_less" : "expand_more"} size="sm" />
        </button>
      )}

      {/* Desktop: the full week, Monday-free scrolling required */}
      <ul className="hidden space-y-1 md:block">
        {[...hours]
          .sort((a, b) => a.day_of_week - b.day_of_week)
          .map((h) => (
            <HourRow key={h.day_of_week} h={h} isToday={h.day_of_week === today} />
          ))}
      </ul>
    </div>
  );
}

/* ── Kitchen status — derived from live hours (never hardcoded) ────── */

/** First open day strictly after `fromDay`, wrapping around the week. */
function nextOpenDayLabel(hours: BusinessHours[], fromDay: number): string {
  for (let i = 1; i <= 7; i++) {
    const h = hours.find((x) => x.day_of_week === (fromDay + i) % 7);
    if (h && !h.is_closed) return DAY_NAMES[h.day_of_week];
  }
  return "soon";
}

function KitchenStatus({ hours }: { hours: BusinessHours[] }) {
  const now = new Date();
  const today = hours.find((h) => h.day_of_week === now.getDay());

  let isOpen = false;
  let label = "Kitchen opens soon";
  if (today) {
    if (today.is_closed) {
      label = `Kitchen opens ${nextOpenDayLabel(hours, now.getDay())}`;
    } else {
      const minutesNow = now.getHours() * 60 + now.getMinutes();
      const [oh, om] = today.open_time.split(":").map(Number);
      const [ch, cm] = today.close_time.split(":").map(Number);
      isOpen = minutesNow >= oh * 60 + om && minutesNow < ch * 60 + cm;
      label = isOpen
        ? "Kitchen is LIVE"
        : minutesNow < oh * 60 + om
          ? `Kitchen opens ${formatTime(today.open_time)}`
          : `Kitchen opens ${nextOpenDayLabel(hours, now.getDay())}`;
    }
  }

  return (
    <p className="mt-4 flex items-center gap-2 font-body-sm text-background-cream/70">
      <span
        aria-hidden="true"
        className={cn(
          "h-2 w-2 rounded-full",
          isOpen ? "motion-safe:animate-pulse bg-success-mint" : "bg-background-cream/40"
        )}
      />
      {label}
    </p>
  );
}

/* ── The footer ────────────────────────────────────────────────────── */

const gridContainerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};

const gridColumnVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [hours, setHours] = useState<BusinessHours[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [s, h] = await Promise.all([fetchSiteSettings(), fetchBusinessHours()]);
      if (cancelled) return;
      setSettings(s);
      setHours(h);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // CMS-configured socials first, falling back to the branded defaults.
  const EMPTY_SOCIALS: SiteSettings["social_links"] = {};
  const cmsSocials = settings?.social_links ?? EMPTY_SOCIALS;
  const socials = SOCIALS.map((s) => ({
    ...s,
    href: cmsSocials[s.label.toLowerCase() as keyof SiteSettings["social_links"]] || s.href,
  }));

  const fadeUp = (delay = 0) => ({
    initial: reduce ? (false as const) : ({ opacity: 0, y: 28 } as const),
    whileInView: reduce ? undefined : ({ opacity: 1, y: 0 } as const),
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <footer className="footer-canvas relative mt-16 overflow-hidden pb-26 text-background-cream md:ml-[240px] md:pb-0">
      {/* Faint grain so the dark canvas doesn't band */}
      <div aria-hidden="true" className="footer-grain pointer-events-none absolute inset-0" />
      <FloatingSprinkles />

      <div className="relative">
        {/* Hero: oversized Fredoka headline + Book CTA + newsletter */}
        <div className="mx-auto max-w-container-max px-margin-mobile pt-14 pb-10 md:px-margin-desktop md:pt-20 md:pb-12">
          <motion.h2 {...fadeUp()} className="max-w-3xl text-balance font-display text-headline-lg-mobile md:font-headline-lg md:text-headline-lg xl:font-display xl:text-display">
            Come get <span className="text-primary-container">crumb</span>-y.
          </motion.h2>
          <motion.p {...fadeUp(0.05)} className="mt-3 max-w-xl font-body-md text-background-cream/75">
            Fresh bakes, warm coffee, and a table with your name on it.
          </motion.p>

          <div className="mt-8 flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
            {/* Book CTA — hidden on mobile; the sticky bar already owns it */}
            <motion.div {...fadeUp(0.1)}>
              <Link
                to="/book"
                className="group hidden items-center gap-2 rounded-[20px] border-2 border-on-surface bg-on-surface px-8 py-4 font-label-bold text-label-bold uppercase text-surface-white shadow-[6px_6px_0_#ff6586] transition-all hover:scale-[1.03] hover:bg-primary active:translate-y-0.5 active:shadow-[3px_3px_0_#ff6586] md:inline-flex"
              >
                Book a Table
                <Icon
                  name="arrow_forward"
                  size="sm"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </motion.div>

            {/* Newsletter — a compositional element, not a strip */}
            <motion.div {...fadeUp(0.15)} className="w-full max-w-md lg:max-w-sm">
              <p className="font-label-bold text-label-bold uppercase tracking-widest text-secondary-container">
                Join the sprinkle list
              </p>
              <p className="mt-1 mb-3 font-body-sm text-background-cream/70">
                New bakes, events &amp; secret menu drops — straight to your inbox.
              </p>
              <NewsletterForm className="footer-newsletter" />
            </motion.div>
          </div>
        </div>

        <FooterMarquee />

        {/* Grid: brand + explore + visit + hours, staggered on scroll */}
        <motion.div
          variants={gridContainerVariants}
          initial={reduce ? false : "hidden"}
          whileInView={reduce ? undefined : "show"}
          viewport={{ once: true, margin: "-40px" }}
          className="mx-auto grid max-w-container-max grid-cols-1 gap-10 px-margin-mobile py-12 sm:grid-cols-2 md:px-margin-desktop md:py-16 lg:grid-cols-12 lg:gap-8"
        >
          {/* Brand + socials */}
          <motion.div variants={gridColumnVariants} className="sm:col-span-2 lg:col-span-4">
            <div className="mb-4 flex items-center gap-2">
              <Icon name="cake" className="text-primary-container" size="md" />
              <span className="font-headline-md text-headline-md font-bold leading-none tracking-tight">
                CRUMB &amp; CONFETTI
              </span>
            </div>
            <p className="mb-6 max-w-xs font-body-sm text-background-cream/70">
              {settings?.description ?? "Artisanal pastries, craft coffee, and a daily dose of celebration."}
            </p>
            <div className="flex flex-wrap gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-label-bold text-label-bold text-background-cream/80 transition-all hover:-translate-y-0.5 hover:border-primary-container hover:bg-primary-container/10 hover:text-primary-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                >
                  <SocialWordmark label={s.label} />
                  {s.label}
                  <Icon
                    name="arrow_forward"
                    size="sm"
                    className="-rotate-45 text-[1em] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                </a>
              ))}
            </div>
          </motion.div>

          {/* Explore — single tidy column (legal links live in the bottom bar) */}
          <motion.nav variants={gridColumnVariants} className="lg:col-span-2" aria-label="Footer navigation">
            <h3 className="mb-5 font-display text-lg uppercase tracking-wide text-secondary-container">Explore</h3>
            <ul className="space-y-3">
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group inline-flex items-center gap-2 font-body-sm text-background-cream/80 transition-colors hover:text-primary-container"
                  >
                    {/* Reserved arrow slot so labels don't shift on hover */}
                    <span aria-hidden="true" className="flex w-4 items-center justify-center">
                      <Icon
                        name="arrow_forward"
                        size="sm"
                        className="text-primary-container opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
                      />
                    </span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.nav>

          {/* Visit us */}
          <motion.div variants={gridColumnVariants} className="lg:col-span-3">
            <h3 className="mb-5 font-display text-lg uppercase tracking-wide text-secondary-container">Visit us</h3>
            <address className="space-y-3 font-body-sm not-italic text-background-cream/80">
              <p className="flex items-start gap-2">
                <Icon name="location_on" size="sm" className="mt-0.5 shrink-0 text-primary-container" />
                <span>
                  {settings?.address}, {settings?.city}
                </span>
              </p>
              <p>
                <a
                  href={`tel:${settings?.phone}`}
                  className="flex items-center gap-2 transition-colors hover:text-primary-container"
                >
                  <Icon name="call" size="sm" className="shrink-0 text-primary-container" /> {settings?.phone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${settings?.email}`}
                  className="flex items-start gap-2 transition-colors hover:text-primary-container"
                >
                  <Icon name="mail" size="sm" className="mt-0.5 shrink-0 text-primary-container" />
                  <span className="break-words">{settings?.email}</span>
                </a>
              </p>
            </address>
          </motion.div>

          {/* Hours — today highlighted; collapsible on mobile */}
          <motion.div variants={gridColumnVariants} className="lg:col-span-3">
            <h3 className="mb-5 font-display text-lg uppercase tracking-wide text-secondary-container">Hours</h3>
            <FooterHours hours={hours} />
            <KitchenStatus hours={hours} />
          </motion.div>
        </motion.div>

        {/* Legal bar */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-container-max flex-col items-center justify-between gap-3 px-margin-mobile py-6 text-center font-body-sm text-background-cream/70 sm:flex-row md:px-margin-desktop">
            <p>© {new Date().getFullYear()} Crumb &amp; Confetti. All rights sprinkled with joy.</p>
            <nav className="flex items-center gap-5" aria-label="Legal">
              <Link to="/privacy" className="transition-colors hover:text-primary-container">
                Privacy
              </Link>
              <Link to="/terms" className="transition-colors hover:text-primary-container">
                Terms
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 transition-colors hover:text-primary-container"
                title="Admin dashboard"
              >
                <Icon name="settings" size="sm" /> Staff
              </Link>
            </nav>
            <p className="flex items-center gap-1.5">
              Baked with <Icon name="favorite" size="sm" className="text-tertiary-container" /> in {settings?.city ?? "Brooklyn"}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
