"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Accent } from "@/components/ui/Accent";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowUpRight, InstagramIcon, TikTokIcon } from "@/components/ui/Icons";
import { socialUrl, splitParagraphs } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";

export function About({
  about,
  contact,
}: {
  about: SiteSettings["about"];
  contact: Pick<SiteSettings["contact"], "instagram" | "tiktok">;
}) {
  // Same Instagram / TikTok as Admin → Contact & socials; an empty field hides its icon.
  const socials = [
    { label: "Instagram", href: socialUrl(contact.instagram, "instagram"), Icon: InstagramIcon },
    { label: "TikTok", href: socialUrl(contact.tiktok, "tiktok"), Icon: TikTokIcon },
  ].filter((s) => s.href);

  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["6%", "-6%"]);
  const insetY = useTransform(scrollYProgress, [0, 1], ["20%", "-15%"]);

  return (
    <section id="about" ref={ref} className="section-y glow relative overflow-hidden bg-ink">
      <div className="container-x grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6 lg:col-span-5">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-sand">
              <span className="h-1.5 w-1.5 rounded-full bg-olive" aria-hidden />
              {about.eyebrow}
            </p>
            <h2 className="display mt-5 text-[clamp(2.6rem,6.5vw,5.75rem)]">
              <Accent text={about.heading} />
            </h2>
          </Reveal>

          <div className="mt-8">
            {splitParagraphs(about.bio).map((p, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <p
                  className={
                    i === 0
                      ? "text-xl font-medium leading-snug tracking-tight text-bone md:text-2xl"
                      : "mt-5 text-base leading-relaxed text-sand md:text-[1.05rem]"
                  }
                >
                  {p}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="mt-10 flex flex-wrap items-center gap-3">
            <a href="#contact" className="btn-accent group">
              Work with me
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
            {socials.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                title={label}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/20 text-bone transition-colors duration-300 hover:border-olive hover:bg-olive hover:text-ink"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </Reveal>
        </div>

        <div className="relative md:col-span-6 lg:col-span-6 lg:col-start-7">
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-mist">
            <motion.div className="absolute inset-[-6%]" style={reduce ? undefined : { y: photoY }}>
              {about.photoUrl && (
                <Media
                  src={about.photoUrl}
                  alt={about.photoAlt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              )}
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" aria-hidden />
          </div>
          {about.secondaryPhotoUrl && (
            <motion.div
              className="absolute -bottom-8 -left-6 hidden aspect-square w-[34%] overflow-hidden rounded-2xl border-4 border-ink bg-mist md:block lg:-left-16"
              style={reduce ? undefined : { y: insetY }}
            >
              <Media src={about.secondaryPhotoUrl} alt="" fill sizes="20vw" className="object-cover" />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
