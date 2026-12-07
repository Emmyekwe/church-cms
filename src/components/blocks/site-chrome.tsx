import { Church, MapPin } from "lucide-react";
import type { RenderKit } from "@/components/blocks/kit";
import { HEADER_ID, safeHref, SHORT_TEXT, type HeaderConfig, type NavItem, type ThemeConfig } from "@/lib/site/schema";

const LOGO_HEIGHT: Record<HeaderConfig["logoSize"], number> = { sm: 32, md: 44, lg: 60 };

interface SiteHeaderProps {
  name: string;
  header: HeaderConfig;
  style: ThemeConfig["headerStyle"];
  nav: NavItem[];
  /** Over a hero: transparent and absolutely positioned. Otherwise it sits on the primary color. */
  overlay: boolean;
  kit: RenderKit;
}

/** Site header: logo and church name, menu links, and an optional button. */
export function SiteHeader({ name, header, style, nav, overlay, kit }: SiteHeaderProps) {
  const { Text, editing } = kit;
  const scope = { id: HEADER_ID, textStyles: header.textStyles };
  // The menu is only editable in place once it is a custom menu; the automatic one follows section names.
  const customMenu = header.navigation !== null;
  const centered = style === "centered";
  const height = LOGO_HEIGHT[header.logoSize];
  const showCta = editing ? Boolean(header.ctaLabel || header.ctaHref) : Boolean(header.ctaLabel.trim());

  const brand = (
    <a href="#" className="flex min-w-0 items-center gap-3">
      {header.logo ? (
        // A small data URL resized in the studio; next/image optimisation would add nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={header.logo} alt={`${header.brandText || name} logo`} style={{ height, width: "auto" }} className="shrink-0 object-contain" />
      ) : (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-current/50">
          <Church size={16} aria-hidden="true" />
        </span>
      )}
      {header.showName && (
        <Text scope={scope} path="brandText" value={header.brandText || name} placeholder={name} className="truncate text-[12px] font-semibold uppercase tracking-[0.14em]" maxLength={SHORT_TEXT} />
      )}
    </a>
  );

  const links = (nav.length > 0 || showCta) && (
    <div className={`hidden flex-wrap items-center gap-x-7 gap-y-2 @2xl:flex ${centered ? "justify-center" : ""}`}>
      {nav.length > 0 && (
        <nav aria-label="Site" className="flex flex-wrap gap-x-7 gap-y-2 text-[13px] font-medium opacity-85">
          {nav.map((item, index) => (
            <a key={item.id} href={item.href}>
              {customMenu ? <Text scope={scope} path={`navigation.${index}.label`} value={item.label} placeholder="Menu link" maxLength={40} /> : item.label}
            </a>
          ))}
        </nav>
      )}
      {showCta && (
        <a href={safeHref(header.ctaHref)} className="inline-flex h-10 items-center rounded-(--site-radius) border border-current/40 px-4 text-[12px] font-semibold">
          <Text scope={scope} path="ctaLabel" value={header.ctaLabel} placeholder="Button label" maxLength={SHORT_TEXT} />
        </a>
      )}
    </div>
  );

  return (
    <header className={`z-20 px-5 text-(--site-on-primary) @2xl:px-10 ${overlay ? "absolute inset-x-0 top-0" : "bg-(--site-primary)"}`}>
      <div className={`mx-auto flex max-w-[1120px] gap-4 py-5 ${centered ? "flex-col items-center @2xl:gap-3" : "items-center justify-between"}`}>
        {brand}
        {links}
      </div>
    </header>
  );
}

export function SiteFooter({ name, location }: { name: string; location: string }) {
  return (
    <footer className="border-t border-(--site-text)/10 bg-(--site-surface) px-5 @2xl:px-10">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-3 py-8 text-[13px] text-(--site-text)/65 @2xl:flex-row @2xl:items-center @2xl:justify-between">
        {location ? <p className="flex items-center gap-2"><MapPin size={14} aria-hidden="true" /> {location}</p> : <p>{name}</p>}
        <p>© {name}. Built with ChurchFlow.</p>
      </div>
    </footer>
  );
}
