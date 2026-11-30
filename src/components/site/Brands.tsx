import { Accent } from "@/components/ui/Accent";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import type { Brand, SiteSettings } from "@/lib/types";

function Logo({ brand, repeat = false }: { brand: Brand; repeat?: boolean }) {
  const inner = brand.logo_url ? (
    <Media
      src={brand.logo_url}
      alt={brand.name}
      width={220}
      height={88}
      loading="lazy"
      className="h-12 w-auto max-w-[10rem] object-contain opacity-60 brightness-0 invert transition duration-500 group-hover/logo:opacity-100 group-hover/logo:brightness-100 group-hover/logo:invert-0 md:h-14 md:max-w-[12rem]"
    />
  ) : (
    <span className="display text-xl text-bone/60 md:text-2xl">{brand.name}</span>
  );
  return (
    <li
      className={`group/logo flex shrink-0 items-center px-7 md:px-12 ${repeat ? "motion-reduce:hidden" : ""}`}
      aria-hidden={repeat || undefined}
    >
      {brand.website_url ? (
        <a
          href={brand.website_url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={brand.name}
          tabIndex={repeat ? -1 : undefined}
        >
          {inner}
        </a>
      ) : (
        inner
      )}
    </li>
  );
}

export function Brands({ brands, copy }: { brands: Brand[]; copy: SiteSettings["brands"] }) {
  if (brands.length === 0) return null;

  // Repeat short lists so one "half" of the track is always wider than the screen.
  const minItems = 8;
  const base = Array.from({ length: Math.ceil(minItems / brands.length) }, () => brands).flat();
  const duration = `${Math.max(base.length * 4, 24)}s`;

  return (
    <section id="brands" className="overflow-hidden bg-ink py-16 md:py-24">
      <Reveal className="container-x mb-10 md:mb-14">
        <div className="flex items-center gap-4">
          <h2 className="eyebrow shrink-0 text-bone">
            <Accent text={copy.heading} />
          </h2>
          <span className="h-px flex-1 bg-bone/15" aria-hidden />
          {copy.subheading && <p className="hidden shrink-0 text-sm text-sand md:block">{copy.subheading}</p>}
        </div>
        {copy.subheading && <p className="mt-3 text-sm text-sand md:hidden">{copy.subheading}</p>}
      </Reveal>

      <div
        className="group relative rounded-none border-y border-bone/10 bg-mist/60 py-8 md:py-10 [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
        style={{ ["--marquee-duration" as string]: duration }}
      >
        {/* Two identical halves; translating by -50% loops seamlessly. */}
        <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none">
          <ul className="flex items-center motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-8">
            {base.map((b, i) => (
              <Logo key={`${b.id}-a${i}`} brand={b} repeat={i >= brands.length} />
            ))}
          </ul>
          <ul className="flex items-center motion-reduce:hidden" aria-hidden>
            {base.map((b, i) => (
              <Logo key={`${b.id}-b${i}`} brand={b} repeat />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
