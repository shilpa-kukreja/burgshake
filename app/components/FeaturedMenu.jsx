"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Star,
  Flame,
  Leaf,
  WheatOff,
  Check,
  Heart,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DIETARY_META } from "../data/menuItems";
import { api, resolveImageUrl } from "../lib/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const ICONS = {
  veg: Leaf,
  "gluten-free": WheatOff,
  spicy: Flame,
};

const GAP = 24; // gap-6
const AUTOSCROLL_SPEED = 0.6; // px per frame (~36px/s at 60fps) — slow & smooth
const RESUME_DELAY = 2500; // ms after interaction before auto-scroll resumes

export default function FeaturedMenu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(null);
  const [inView, setInView] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const trackRef = useRef(null);
  const sectionRef = useRef(null);
  const rafRef = useRef(null);
  const pausedRef = useRef(false);
  const resumeTimerRef = useRef(null);
  const reducedMotionRef = useRef(false);

  const { addItem } = useCart();
  const { toggleItem, isWishlisted } = useWishlist();

  /* ── Fetch bestsellers ─────────────────────────── */
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getFeaturedBestsellers();
        if (!active) return;
        const normalized = (res.data.items || []).map((it) => ({
          ...it,
          id: it.slug,
        }));
        setItems(normalized);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err.message || "Failed to load bestsellers");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  /* ── Respect reduced motion ────────────────────── */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = (e) => (reducedMotionRef.current = e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  /* ── Visibility observer ───────────────────────── */
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  /* ── Update arrow enabled/disabled state ───────── */
  const updateArrows = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    setCanScrollLeft(t.scrollLeft > 4);
    setCanScrollRight(t.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    updateArrows();
    const t = trackRef.current;
    if (!t) return;
    t.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      t.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, items.length]);

  /* ── Smooth rAF auto-scroll (pause-aware) ──────── */
  useEffect(() => {
    if (!inView || !items.length) return;

    const tick = () => {
      const t = trackRef.current;
      if (t && !pausedRef.current && !reducedMotionRef.current) {
        const max = t.scrollWidth - t.clientWidth;
        if (max > 0) {
          if (t.scrollLeft >= max - 0.5) {
            // loop back to start smoothly
            t.scrollTo({ left: 0, behavior: "smooth" });
          } else {
            t.scrollLeft += AUTOSCROLL_SPEED;
          }
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [inView, items.length]);

  /* ── Pause / resume helpers ────────────────────── */
  const pauseAuto = useCallback(() => {
    pausedRef.current = true;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
  }, []);

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      pausedRef.current = false;
    }, RESUME_DELAY);
  }, []);

  useEffect(
    () => () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    },
    [],
  );

  /* ── Arrow click: scroll by one card width ─────── */
  const scrollByCard = useCallback(
    (dir) => {
      const t = trackRef.current;
      if (!t) return;
      pauseAuto();
      const card = t.querySelector("[data-card]");
      const step = card ? card.getBoundingClientRect().width + GAP : 300;
      t.scrollBy({ left: dir * step, behavior: "smooth" });
      scheduleResume();
    },
    [pauseAuto, scheduleResume],
  );

  /* ── Cart / wishlist ───────────────────────────── */
  const handleAdd = (item) => {
    addItem(item);
    setAdded(item.id);
    setTimeout(() => setAdded(null), 1400);
  };

  const handleWishlist = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    toggleItem(item);
  };

  if (error) return null;
  if (!loading && items.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#FFF6EC] py-8 sm:py-8 lg:py-12"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-40 -top-40 h-[620px] w-[620px] rounded-full bg-[radial-gradient(circle,_rgba(249,115,22,0.20)_0%,_rgba(249,115,22,0.05)_40%,_transparent_70%)]" />
        <div className="absolute -left-40 bottom-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,_rgba(249,115,22,0.12)_0%,_transparent_65%)]" />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgb(249 115 22 / 0.14) 1px, transparent 0)",
            backgroundSize: "30px 30px",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#FDFCFB] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#FDFCFB] to-transparent" />
      </div>

      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-brand-600">
              <span className="h-px w-6 bg-brand-500" />
              Our Bestsellers
            </div>
            <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-[-0.02em] text-neutral-950 sm:text-4xl lg:text-[2.6rem]">
              The Favourites{" "}
              <span className="font-serif italic font-normal text-brand-500">
                Everyone Craves.
              </span>
            </h2>
          </div>

          {/* Right side: arrows + view-all */}
          <div className="flex shrink-0 items-center gap-4">
            {/* Arrow controls (hidden on mobile where swipe is natural) */}
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollByCard(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll left"
                className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-900 transition-all duration-300 hover:border-neutral-950 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-neutral-300 disabled:hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard(1)}
                disabled={!canScrollRight}
                aria-label="Scroll right"
                className="grid h-9 w-9 place-items-center rounded-full border border-neutral-300 bg-white text-neutral-900 transition-all duration-300 hover:border-neutral-950 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-neutral-300 disabled:hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <Link
              href="/menu"
              className="group inline-flex items-center gap-2 text-[12.5px] font-semibold text-neutral-950"
            >
              <span className="border-b border-neutral-950 pb-0.5 transition-colors group-hover:border-brand-500 group-hover:text-brand-600">
                View full menu
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:text-brand-600" />
            </Link>
          </div>
        </div>

        {/* Skeleton */}
        {loading ? (
          <div className="mt-10 flex gap-6 overflow-hidden pb-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="w-[280px] shrink-0 animate-pulse overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(23,23,23,0.04)] sm:w-[300px]"
              >
                <div className="aspect-[4/3] bg-neutral-200/70" />
                <div className="space-y-3 px-5 pb-5 pt-4">
                  <div className="h-3 w-2/3 rounded bg-neutral-200" />
                  <div className="h-3 w-full rounded bg-neutral-100" />
                  <div className="h-3 w-1/2 rounded bg-neutral-100" />
                  <div className="mt-4 flex items-center justify-between">
                    <div className="h-4 w-16 rounded bg-neutral-200" />
                    <div className="h-10 w-10 rounded-full bg-neutral-200" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Scroll track */
          <div
            ref={trackRef}
            onMouseEnter={pauseAuto}
            onMouseLeave={scheduleResume}
            onTouchStart={pauseAuto}
            onTouchEnd={scheduleResume}
            onFocus={pauseAuto}
            onBlur={scheduleResume}
            className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{ scrollBehavior: "auto" }} // let rAF drive smoothness; snap still works
          >
            {items.map((item) => {
              const isAdded = added === item.id;
              const wishlisted = isWishlisted(item.id);

              return (
                <article
                  key={item.id}
                  data-card
                  className="group relative flex w-[280px] shrink-0 snap-start flex-col overflow-hidden rounded-xl bg-white shadow-[0_1px_2px_rgba(23,23,23,0.04),0_8px_24px_-16px_rgba(249,115,22,0.15)] transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-25px_rgba(249,115,22,0.4)] sm:w-[300px]"
                >
                  <Link
                    href={`/menu/${item.slug}`}
                    className="relative block aspect-[4/3] overflow-hidden bg-neutral-100"
                  >
                    <img
                      src={resolveImageUrl(item.img)}
                      alt={item.name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      loading="lazy"
                    />
                    {item.tag && (
                      <span className="absolute left-3 top-3 rounded-full bg-neutral-950/90 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                        {item.tag}
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-[10.5px] font-bold text-neutral-900 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.2)] backdrop-blur-sm">
                      <Star className="h-3 w-3 fill-brand-500 text-brand-500" />
                      {item.rating}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={(e) => handleWishlist(e, item)}
                    aria-label={
                      wishlisted
                        ? `Remove ${item.name} from wishlist`
                        : `Add ${item.name} to wishlist`
                    }
                    aria-pressed={wishlisted}
                    className={`absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full backdrop-blur-md transition-all duration-300 active:scale-90 ${
                      wishlisted
                        ? "bg-brand-500 text-white shadow-[0_8px_20px_-8px_rgba(249,115,22,0.7)]"
                        : "bg-white/95 text-neutral-700 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.25)] hover:bg-brand-50 hover:text-brand-600"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 transition-transform duration-300 ${
                        wishlisted ? "fill-white scale-110" : ""
                      }`}
                      strokeWidth={2.2}
                    />
                  </button>

                  <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
                    <div className="mb-2.5 flex flex-wrap gap-1.5">
                      {(item.dietary || []).map((d) => {
                        const meta = DIETARY_META[d];
                        const Icon = ICONS[d];
                        if (!meta) return null;
                        return (
                          <span
                            key={d}
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-[3px] text-[9.5px] font-bold uppercase tracking-wider ${meta.color}`}
                          >
                            <Icon className="h-2.5 w-2.5" />
                            {meta.label}
                          </span>
                        );
                      })}
                    </div>

                    <Link href={`/menu/${item.slug}`}>
                      <h3 className="font-display text-[16px] font-bold leading-snug tracking-[-0.01em] text-neutral-950 transition-colors hover:text-brand-600">
                        {item.name}
                      </h3>
                    </Link>

                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-neutral-500">
                      {item.desc}
                    </p>

                    <div className="mt-5 flex items-end justify-between gap-3 pt-1">
                      <div className="leading-none">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display text-lg font-bold text-neutral-950">
                            ₹{item.price}
                          </span>
                          {item.mrp && (
                            <span className="text-[11.5px] font-medium text-neutral-400 line-through">
                              ₹{item.mrp}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                          {item.reviews} reviews
                        </div>
                      </div>

                      <button
                        onClick={() => handleAdd(item)}
                        aria-label={`Add ${item.name} to cart`}
                        className={`group/btn relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full transition-all duration-300 ${
                          isAdded
                            ? "bg-emerald-500 text-white shadow-[0_8px_20px_-8px_rgba(16,185,129,0.6)]"
                            : "bg-neutral-950 text-white hover:bg-brand-500 hover:shadow-[0_10px_24px_-10px_rgba(249,115,22,0.6)]"
                        }`}
                      >
                        {isAdded ? (
                          <Check className="h-4 w-4" strokeWidth={3} />
                        ) : (
                          <Plus className="h-4 w-4 transition-transform duration-300 group-hover/btn:rotate-90" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-center text-[10.5px] font-semibold uppercase tracking-[0.18em] text-neutral-400 sm:hidden">
          Swipe to explore
        </p>
      </div>
    </section>
  );
}