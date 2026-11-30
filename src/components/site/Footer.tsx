export function Footer({ name, tagline }: { name: string; tagline: string }) {
  return (
    <footer className="border-t border-bone/10 bg-ink py-10 text-sand">
      <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-bone">
          <span className="h-2 w-2 rounded-full bg-olive" aria-hidden />
          {name}
        </p>
        <p className="eyebrow text-[0.62rem]">{tagline}</p>
        <p className="text-xs">
          © {new Date().getFullYear()} {name}. All rights reserved.
          <a href="#top" className="eyebrow ml-6 text-[0.62rem] text-bone transition-colors hover:text-olive">
            Back to top ↑
          </a>
        </p>
      </div>
    </footer>
  );
}
