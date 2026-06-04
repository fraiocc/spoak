"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/ui/CopyButton";
import { IconHeart } from "@/components/ui/Icons";
import { SectionCard } from "@/components/ui/Card";
import DonateModal from "@/components/sponsors/DonateModal";

const CRYPTO = [
  { name: "Ethereum",  address: "0xf09bA63D240Fb5144717CdD1b8375a1025F9Fa10" },
  { name: "Bitcoin",   address: "bc1qdmwq3ekcxmk7cewvxjmru8qg4m9x9qrkmacc8a" },
  { name: "Solana",    address: "Erv8bUB1aB4wwYSj9Vh3HLAY3LMoLmTHQNmp6s52pxK4" },
  { name: "Linea",     address: "0xf09bA63D240Fb5144717CdD1b8375a1025F9Fa10" },
  { name: "Base",      address: "0xf09bA63D240Fb5144717CdD1b8375a1025F9Fa10" },
  { name: "BNB Chain", address: "0xf09bA63D240Fb5144717CdD1b8375a1025F9Fa10" },
  { name: "Tron",      address: "THd6HJYV442wtt9ji87rSCZQBnPvv6BhYq" },
];

export default function SponsorsPage() {
  const { t } = useTranslation();
  const [donateOpen, setDonateOpen] = useState(false);

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/10 px-3 py-1 text-xs font-medium text-pink-400 mb-3">
            <IconHeart className="h-3 w-3" /> {t("sponsors.badge")}
          </span>
          <h1 className="text-2xl font-bold text-white">{t("sponsors.title")}</h1>
          <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{t("sponsors.description")}</p>
        </div>

        <SectionCard className="mb-5" bodyClassName="p-6 sm:p-8">
          <h2 className="text-base font-semibold text-white mb-2">{t("sponsors.whyTitle")}</h2>
          <p className="text-[13px] text-zinc-400 leading-relaxed mb-6">{t("sponsors.whyDesc")}</p>
          <ul className="space-y-3.5">
            {(t("sponsors.perks", { returnObjects: true }) as string[]).map((perk, i) => (
              <li key={i} className="flex items-start gap-3 text-[13px] font-medium text-zinc-300">
                <span className="h-1.5 w-1.5 rounded-full bg-pink-400 shrink-0 mt-1.5 shadow-[0_0_8px_rgba(244,114,182,0.6)]" />
                <span className="leading-relaxed">{perk}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <a
          href="https://www.buymeacoffee.com/tandstik"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center w-full mb-5 hover:scale-[1.02] active:scale-95 transition-all duration-300"
        >
          <Image
            src="https://img.buymeacoffee.com/button-api/?text=Buy me a coffee&emoji=☕&slug=tandstik&button_colour=FFDD00&font_colour=000000&font_family=Lato&outline_colour=000000&coffee_colour=ffffff"
            alt="Buy me a coffee"
            width={217}
            height={60}
            className="hover:opacity-90 transition-opacity drop-shadow-md"
            unoptimized
          />
        </a>

        <SectionCard
          className="mb-4"
          bodyClassName="p-6 sm:p-8"
          header={
            <>
              <h2 className="text-base font-semibold text-white">{t("sponsors.cryptoTitle")}</h2>
              <button
                onClick={() => setDonateOpen(true)}
                className="rounded-xl border border-primary/40 px-5 py-2.5 text-[13px] font-semibold text-primary bg-primary/20 shadow-sm hover:bg-primary/30 hover:shadow-[0_0_15px_rgba(111,81,218,0.2)] hover:scale-[1.02] active:scale-95 transition-all duration-300"
              >
                {t("sponsors.donateBtn")}
              </button>
            </>
          }
        >
          <p className="text-[13px] text-zinc-400 mb-6">{t("sponsors.cryptoDesc")}</p>
          <div className="space-y-3">
            {CRYPTO.map(({ name, address }) => (
              <div key={name} className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-[1.25rem] glass-panel border border-glass-border p-4 hover:border-white/10 transition-all">
                <span className="text-[13px] font-semibold text-white sm:w-24 shrink-0">{name}</span>
                <span className="text-[12px] text-zinc-400 font-mono break-all bg-black/40 px-3 py-2.5 rounded-lg border border-white/5 shadow-inner flex-1 leading-relaxed">{address}</span>
                <CopyButton 
                  textToCopy={address} 
                  successMessage={t("sponsors.cryptoCopied")} 
                  className="shrink-0 w-full sm:w-auto flex justify-center rounded-xl bg-white/[0.02] border border-white/5 px-4 py-2 text-[12px] font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] hover:border-white/10 active:scale-95 transition-all shadow-sm"
                >
                  {t("common.copy")}
                </CopyButton>
              </div>
            ))}
          </div>
        </SectionCard>

        <p className="text-center text-xs text-zinc-600 mt-4">{t("sponsors.thanks")}</p>
      </motion.div>

      <DonateModal open={donateOpen} onClose={() => setDonateOpen(false)} />
    </div>
  );
}
