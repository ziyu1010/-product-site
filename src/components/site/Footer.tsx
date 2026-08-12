import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/lib/utils/site";
import { getSiteSettings } from "@/lib/data/settings";

export async function Footer() {
  const settings = await getSiteSettings();
  const name = settings.site_name || siteConfig.name;
  const description = settings.site_description || siteConfig.description;
  const logoUrl = settings.logo_url || null;

  const contactLines = [
    settings.contact_phone && `電話：${settings.contact_phone}`,
    settings.contact_email && `信箱：${settings.contact_email}`,
    settings.contact_line_id && `LINE：${settings.contact_line_id}`,
    settings.contact_address && `地址：${settings.contact_address}`,
  ].filter((line): line is string => Boolean(line));

  return (
    <footer className="mt-auto border-t border-border bg-surface pb-16 pt-8 sm:pb-8">
      <Container className="flex items-center gap-[2cm] text-sm text-muted-foreground">
        {logoUrl && (
          <Image
            src={logoUrl}
            alt={name}
            width={160}
            height={160}
            className="h-24 w-24 shrink-0 rounded-full object-contain sm:h-40 sm:w-40"
          />
        )}
        <div className="flex flex-col gap-2">
          <p className="font-medium text-foreground">{name}</p>
          <p>{description}</p>
          {contactLines.length > 0 && (
            <div className="mt-2 flex flex-col gap-0.5">
              {contactLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
          {settings.footer_note && <p className="mt-2">{settings.footer_note}</p>}
          <p className="mt-4 text-xs">
            &copy; {new Date().getFullYear()} {name}. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  );
}
