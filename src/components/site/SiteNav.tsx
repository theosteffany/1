"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string };

export function SiteNav({ name, links }: { name: string; links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-40 text-bone transition-colors duration-500",
          scrolled ? "border-b border-bone/10 bg-ink/70 backdrop-blur-xl" : "bg-transparent",
        )}
      >
        <nav className="container-x grid grid-cols-[1fr_auto_1fr] items-center py-4 md:py-5">
          <ul className="hidden items-center gap-7 md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-[0.8rem] text-bone/70 transition-colors hover:text-olive">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href="#top"
            className="col-start-1 flex items-center gap-2 justify-self-start text-sm font-semibold uppercase tracking-[0.22em] md:col-start-2 md:justify-self-center"
            aria-label={`${name} — back to top`}
          >
            <span className="h-2 w-2 rounded-full bg-olive" aria-hidden />
            {name}
          </a>
          <div className="col-start-3 flex justify-end">
            <a
              href="#contact"
              className="hidden items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-olive transition-colors hover:text-bone md:inline-flex"
            >
              Work with me <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              className="eyebrow -mr-2 rounded-full p-2 md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(true)}
            >
              Menu
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="glow fixed inset-0 z-50 flex flex-col bg-ink text-bone md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container-x flex items-center justify-between py-5">
              <span className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em]">
                <span className="h-2 w-2 rounded-full bg-olive" aria-hidden />
                {name}
              </span>
              <button type="button" className="eyebrow -mr-2 p-2" onClick={() => setOpen(false)} autoFocus>
                Close
              </button>
            </div>
            <ul className="container-x mt-auto space-y-2 pb-16">
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <a href={l.href} onClick={() => setOpen(false)} className="display block text-[13vw] transition-colors active:text-olive">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
