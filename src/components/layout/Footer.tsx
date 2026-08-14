"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { IconGithub, IconDiscord, IconHeart } from "@/components/ui/Icons";

const NAV_LINKS = [
  { href: "/tools",       key: "nav.tools" },
  { href: "/docs",        key: "nav.docs" },
  { href: "/about",       key: "nav.about" },
];

const SOCIAL_LINKS = [
  { href: "https://github.com/fraiocc/spoak", label: "GitHub",  icon: <IconGithub className="h-4 w-4" /> },
  { href: "/discord",                         label: "Discord", icon: <IconDiscord className="h-4 w-4" /> },
];

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 bg-transparent">
      <div className="mx-auto max-w-6xl px-6 py-12 flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <Image src="/spoak.svg" alt="Spoak" width={24} height={24} />
            <span className="font-bold text-white text-base tracking-tight">Spoak</span>
          </Link>

          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            {NAV_LINKS.map(({ href, key }) => (
              <Link
                key={href}
                href={href}
                className="text-xs sm:text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {t(key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {SOCIAL_LINKS.map(({ href, label, icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                aria-label={label}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors"
              >
                {icon}
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-6 border-t border-white/[0.03]">
          <p className="text-xs text-zinc-500">{t("footer.tagline")}</p>
          <p className="text-xs text-zinc-600">© {year} Spoak. {t("footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
}
