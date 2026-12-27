"use client";

import { useEffect, useState } from "react";

import { Star } from "@/components/ui/icons/Star";
import { cn } from "@/lib/cn";
import { chosenName } from "@/lib/profile/readerName";
import { submitStoreReview } from "@/lib/shop/catalogClient";
import { createClient } from "@/lib/supabase/client";
import { useTranslate } from "@/components/i18n/MessagesProvider";

const field =
  "w-full rounded-md border border-paper/15 bg-night px-4 py-3 font-sans text-ui text-paper placeholder:text-paper/55 focus:outline-none focus:border-paper/40 focus:ring-1 focus:ring-paper/20";

/** Shorten a profile name to marketplace form: "Markos Vasilios" -> "Markos V." */
function formatReviewerName(full: string | null | undefined): string {
  if (!full) return "";
  const parts = full.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 24);
  const last = parts[parts.length - 1];
  return `${parts[0]} ${last[0].toUpperCase()}.`;
}

/** The verified-buyer store-review form: a star picker, an optional note, a
 *  location, and a choice to post anonymously. Mirrors WriteReviewForm but
 *  writes a review of the store itself. */
export function WriteStoreReviewForm({
  storeId,
  storeName,
  onSubmitted,
}: {
  storeId: string;
  storeName: string;
  onSubmitted: () => void;
}) {
  const { t } = useTranslate();
  const [stars, setStars] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (cancelled) return;
        // The name they chose; with none the field stays empty, for them to fill or leave.
        setName(formatReviewerName(chosenName(data.user)));
      })
      .catch(() => {
        /* signed out / offline: leave the name blank */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (stars < 1) {
      setError("Choose a star rating.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await submitStoreReview({
        storeId,
        stars,
        body: body.trim() || null,
        displayName: name.trim() || null,
        location: location.trim() || null,
        anonymous,
      });
      onSubmitted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save your review.");
    } finally {
      setBusy(false);
    }
  }

  const shown = hover || stars;
  const postingAs = anonymous
    ? "Anonymous · ?"
    : // Without a name, what others read (StoreReviewsSection.tsx).
      `${name || "Anonymous"}${location.trim() ? ` · ${location.trim()}` : ""}`;

  return (
    <form
      onSubmit={submit}
      className="mt-4 rounded-xl border border-paper/10 bg-night-soft/60 p-5"
    >
      <p className="font-sans text-ui font-semibold text-paper">
        {t("shop.review")} {storeName}
      </p>
      <p className="mt-1 font-sans text-caption text-paper/55">
        {t("shop.yourOrderFrom")} {storeName} {t("shop.arrivedSoYourReviewIs")}
      </p>

      <div
        className="mt-3 flex items-center gap-1"
        role="group"
        aria-label={t("shop.yourRating")}
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            aria-pressed={stars === i}
            aria-label={`${i} ${i === 1 ? "star" : "stars"}`}
            onClick={() => setStars(i)}
            onMouseEnter={() => setHover(i)}
            className={cn(
              "tap-press leading-none transition-colors",
              i <= shown ? "text-paper" : "text-paper/30 hover:text-paper/50",
            )}
          >
            <Star size={26} filled={i <= shown} />
          </button>
        ))}
      </div>

      <label className="mt-3 block">
        <span className="sr-only">{t("shop.yourReview")}</span>
        <textarea dir="auto"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
          maxLength={4000}
          placeholder={`How was your experience with ${storeName}? (optional)`}
          className={field}
        />
      </label>

      <label className="mt-3 block">
        <span className="sr-only">{t("shop.yourLocation")}</span>
        <input dir="auto"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          maxLength={80}
          disabled={anonymous}
          placeholder={t("shop.yourLocationEGChicago")}
          className={cn(field, anonymous && "opacity-50")}
        />
      </label>

      <label className="mt-3 flex items-center gap-2.5">
        <input
          type="checkbox"
          checked={anonymous}
          onChange={(e) => setAnonymous(e.target.checked)}
          className="h-4 w-4 accent-paper"
        />
        <span className="font-sans text-detail text-paper/75">
          {t("shop.postAnonymouslyHideMyName")}
        </span>
      </label>

      <p className="mt-2 font-sans text-caption text-paper/45">
        {t("shop.shownAs")} <span className="text-paper/70">{postingAs}</span>
      </p>

      {error ? (
        <p role="alert" className="mt-2 font-sans text-detail text-crimson-soft">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={busy}
        className="tap-press mt-3 inline-flex min-h-[44px] items-center rounded-pill bg-paper px-6 font-sans text-ui font-semibold text-night hover:bg-paper/90 disabled:opacity-60"
      >
        {busy ? "Saving…" : "Post review"}
      </button>
    </form>
  );
}
