import { Accent } from "@/components/ui/Accent";
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, TikTokIcon } from "@/components/ui/Icons";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { handleFromUrl, socialUrl } from "@/lib/utils";
import type { SiteSettings } from "@/lib/types";
import { ContactForm } from "./ContactForm";

export function Contact({ contact }: { contact: SiteSettings["contact"] }) {
  const rows = [
    contact.email && { icon: MailIcon, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    contact.instagram && {
      icon: InstagramIcon,
      label: "Instagram",
      value: handleFromUrl(contact.instagram),
      href: socialUrl(contact.instagram, "instagram"),
    },
    contact.tiktok && {
      icon: TikTokIcon,
      label: "TikTok",
      value: handleFromUrl(contact.tiktok),
      href: socialUrl(contact.tiktok, "tiktok"),
    },
    contact.phone && { icon: PhoneIcon, label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    contact.location && { icon: PinIcon, label: "Based in", value: contact.location },
  ].filter(Boolean) as Array<{ icon: typeof MailIcon; label: string; value: string; href?: string }>;

  return (
    <section id="contact" className="relative bg-ink">
      {/* Wide photo band with the heading laid over it */}
      <div className="container-x pt-[var(--section-y)]">
        <Reveal className="relative overflow-hidden rounded-3xl bg-mist">
          <div className="relative aspect-[4/5] sm:aspect-[16/10] md:aspect-[21/9]">
            {contact.imageUrl && (
              <Media src={contact.imageUrl} alt="" fill sizes="(min-width: 1440px) 1440px, 100vw" className="object-cover" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-ink/40" aria-hidden />
            <div className="absolute inset-0 flex flex-col justify-between p-5 md:p-10">
              <p className="eyebrow glass w-fit rounded-full px-4 py-2 text-bone">Contact</p>
              <h2 className="display text-[clamp(2.6rem,9vw,8.5rem)] normal-case leading-[0.95]">
                <Accent text={contact.heading} />
              </h2>
            </div>
          </div>
        </Reveal>
      </div>

      <div className="container-x section-y">
        <div className="grid gap-14 md:grid-cols-12 md:gap-8">
          <Reveal className="md:col-span-5">
            {contact.intro && <p className="text-xl font-medium leading-snug tracking-tight md:text-2xl">{contact.intro}</p>}
            <ul className="mt-10 space-y-2">
              {rows.map(({ icon: Icon, label, value, href }) => {
                const content = (
                  <>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-olive">
                      <Icon className="h-[1.1rem] w-[1.1rem]" />
                    </span>
                    <span className="min-w-0">
                      <span className="eyebrow block text-[0.6rem] text-sand">{label}</span>
                      <span className="block truncate text-base">{value}</span>
                    </span>
                  </>
                );
                return (
                  <li key={label}>
                    {href ? (
                      <a
                        href={href}
                        className="flex items-center gap-4 rounded-2xl bg-mist p-3 pr-5 ring-1 ring-bone/5 transition hover:ring-olive/60"
                        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="flex items-center gap-4 rounded-2xl bg-mist p-3 pr-5 ring-1 ring-bone/5">{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="rounded-3xl bg-mist p-6 ring-1 ring-bone/5 md:col-span-7 md:p-10">
            <ContactForm fallbackEmail={contact.email} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
