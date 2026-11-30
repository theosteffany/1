"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Media } from "@/components/ui/Media";
import type { SiteSettings } from "@/lib/types";

const ease = [0.22, 1, 0.36, 1] as const;

/** "120+ | Videos delivered" lines → [{ value, label }] */
function parseStats(raw: string) {
  return raw
    .split("\n")
    .map((line) => line.split("|").map((s) => s.trim()))
    .filter(([value]) => value)
    .slice(0, 3)
    .map(([value, label = ""]) => ({ value, label }));
}

/** "Hook. *Story.* Result." → [{ word, accent }] */
function parseHeadline(raw: string) {
  return (raw.match(/\*[^*]+\*|[^\s*]+/g) ?? []).map((w) =>
    w.startsWith("*") && w.endsWith("*") && w.length > 2 ? { word: w.slice(1, -1), accent: true } : { word: w, accent: false },
  );
}

export function Hero({ hero }: { hero: SiteSettings["hero"] }) {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  // Gentle parallax as you scroll past the hero.
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mediaY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);

  // Pick the mobile cut on small screens, and only attach the source after
  // hydration so the poster paints first (fast LCP).
  useEffect(() => {
    const url = window.matchMedia("(max-width: 767px)").matches && hero.videoMobileUrl ? hero.videoMobileUrl : hero.videoUrl;
    setVideoSrc(url || null);
  }, [hero.videoUrl, hero.videoMobileUrl]);

  // Pause the video when the hero is off-screen to save battery/bandwidth.
  useEffect(() => {
    const el = ref.current;
    const video = videoRef.current;
    if (!el || !video) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [videoSrc]);

  const words = parseHeadline(hero.headline || hero.name);
  const stats = parseStats(hero.stats || "");

  return (
    <section id="top" ref={ref} className="relative h-[100svh] min-h-[36rem] overflow-hidden bg-ink" aria-label="Introduction">
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={reduce ? undefined : { y: mediaY, scale: mediaScale }}
      >
        <Media
          src={hero.posterUrl || "/placeholders/hero-poster.svg"}
          alt=""
          fill
          priority
          sizes="100vw"
          className={`object-cover transition-opacity duration-1000 ${videoReady ? "opacity-0" : "opacity-100"}`}
        />
        {videoSrc && (
          <video
            ref={videoRef}
            key={videoSrc}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${videoReady ? "opacity-100" : "opacity-0"}`}
            src={videoSrc}
            poster={hero.posterUrl || undefined}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            onCanPlay={() => setVideoReady(true)}
          />
        )}
      </motion.div>

      {/* Legibility: darken top (nav + headline) and bottom (cards) */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/10 to-ink/85" aria-hidden />
      <div className="grain absolute inset-0" aria-hidden />

      <div className="container-x relative flex h-full flex-col pb-6 pt-24 md:pb-10 md:pt-28">
        <h1 className="sr-only">
          {hero.name} — {hero.tagline}
        </h1>
        {/* Three words spread across the screen, the *accent* one in lime */}
        <p
          aria-hidden
          className="flex flex-col gap-x-4 text-[clamp(3.6rem,17vw,5rem)] font-medium leading-[0.95] tracking-[-0.045em] sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:text-[clamp(2.6rem,9.5vw,8.5rem)]"
        >
          {words.map(({ word, accent }, i) => (
            <motion.span
              key={i}
              className={accent ? "text-olive" : "text-bone"}
              initial={reduce ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease, delay: 0.15 + i * 0.12 }}
            >
              {word}
            </motion.span>
          ))}
        </p>
        <motion.p
          className="eyebrow mt-4 text-bone/75 md:mt-6"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          {hero.tagline}
        </motion.p>

        <div className="mt-auto flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          {stats.length > 0 && (
            <motion.div
              className="glass flex w-fit gap-6 rounded-2xl px-5 py-4 md:gap-10 md:px-6 md:py-5"
              initial={reduce ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease, delay: 0.7 }}
            >
              {stats.map((s, i) => (
                <div key={i}>
                  <p className={`text-3xl font-semibold tracking-tight md:text-4xl ${i === 0 ? "text-olive" : "text-bone"}`}>
                    {s.value}
                  </p>
                  <p className="mt-1 max-w-[9rem] text-xs leading-snug text-bone/70">{s.label}</p>
                </div>
              ))}
            </motion.div>
          )}
          <motion.div
            className="flex flex-wrap gap-3"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.8 }}
          >
            <a href="#work" className="btn-ghost glass">
              See my work
            </a>
            <a href="#contact" className="btn-accent group">
              Work with me
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** Thin scrolling strip under the hero, like a stadium ticker. */
export function Ticker({ text }: { text: string }) {
  const items = Array.from({ length: 8 }, () => text);
  return (
    <div className="overflow-hidden border-y border-bone/10 bg-ink py-3" aria-hidden>
      <div className="flex w-max animate-marquee motion-reduce:animate-none" style={{ ["--marquee-duration" as string]: "50s" }}>
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0">
            {items.map((t, i) => (
              <span key={i} className="eyebrow flex items-center gap-6 px-6 text-bone/35">
                {t}
                <span className="h-1.5 w-1.5 rounded-full bg-olive" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
