import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/Icon";

const STORAGE_KEY = "crumb-confetti-cookie-consent";
type Consent = "accepted" | "essential";

/**
 * Cookie consent banner (TRD §8 / UI/UX §3.15).
 * Blocks non-essential cookies until the visitor makes an explicit choice —
 * the booking flow never depends on non-essential cookies, so the site
 * stays fully usable either way. Preference is stored client-side.
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Consent | null;
    if (stored !== "accepted" && stored !== "essential") {
      setVisible(true);
    }
  }, []);

  const choose = (value: Consent) => {
    window.localStorage.setItem(STORAGE_KEY, value);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className={
        "fixed left-3 right-3 z-[90] rounded-[16px] border-2 border-on-surface bg-surface-white shadow-[4px_4px_0_#231a11] md:left-auto md:bottom-6 md:right-6 md:rounded-[20px] md:p-6 md:shadow-[6px_6px_0_#231a11] " +
        // Mobile: slim strip floating just above the sticky Book CTA bars
        // (StickyMobileCta ≈ 68px / booking MobileActionBar ≈ 120px tall).
        "bottom-24 p-3.5 md:max-w-2xl"
      }
    >
      {/* Mobile: single row — icon, one-liner, compact actions. Desktop: roomy layout. */}
      <div className="flex items-center gap-3 md:items-start md:gap-4">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-on-surface bg-secondary-container md:h-11 md:w-11"
        >
          <Icon name="cookie" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-headline-sm text-headline-sm leading-tight text-on-surface md:mb-2 md:font-headline-md md:text-headline-md">
            Cookies, but make them sweet
          </h2>
          <p className="hidden font-body-sm text-body-sm text-on-surface-variant md:block">
            We use essential cookies to keep the site working, and non-essential ones (analytics, social embeds) only
            if you accept. Your booking works fine either way — no dark patterns here.
          </p>
          <div className="mt-2 flex gap-2 md:mt-0 md:flex-wrap md:gap-3">
            <button
              type="button"
              onClick={() => choose("accepted")}
              className="inline-flex items-center rounded-lg border-2 border-on-surface bg-primary-container px-3 py-1.5 font-label-bold text-[11px] uppercase text-on-primary-container shadow-[2px_2px_0_#231a11] transition-all hover:bg-primary hover:text-on-primary md:rounded-xl md:px-5 md:py-2.5 md:text-label-bold md:shadow-[3px_3px_0_#231a11]"
            >
              Accept all
            </button>
            <button
              type="button"
              onClick={() => choose("essential")}
              className="inline-flex items-center rounded-lg border-2 border-on-surface bg-surface-white px-3 py-1.5 font-label-bold text-[11px] uppercase text-on-surface shadow-[2px_2px_0_#231a11] transition-all hover:bg-surface-container md:rounded-xl md:px-5 md:py-2.5 md:text-label-bold md:shadow-[3px_3px_0_#231a11]"
            >
              Essential only
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
