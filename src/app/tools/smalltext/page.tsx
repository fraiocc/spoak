"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { toSmallText } from "@/lib/smalltext";
import { CopyButton } from "@/components/ui/CopyButton";
import { SectionCard } from "@/components/ui/Card";

export default function SmallTextPage() {
  const { t } = useTranslation();
  const [input, setInput] = useState("Hello World");
  const [capitalizeFirst, setCapitalizeFirst] = useState(false);
  const output = useMemo(() => toSmallText(input, capitalizeFirst), [input, capitalizeFirst]);

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("smalltext.badge")}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("smalltext.title")}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t("smalltext.description")}</p>
        </div>

        <div className="mb-5 flex items-center justify-between p-4 rounded-2xl bg-white/[0.025]">
          <div>
            <p className="text-sm font-medium text-white">{t("smalltext.toggleLabel")}</p>
            <p className="text-xs text-zinc-400 mt-0.5">{t("smalltext.toggleDesc")}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={capitalizeFirst}
            onClick={() => setCapitalizeFirst((v) => !v)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out p-1 ${
              capitalizeFirst ? "bg-indigo-600" : "bg-white/[0.1]"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
                capitalizeFirst ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">{t("smalltext.inputLabel")}</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={4}
            className="w-full rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] p-5 text-sm text-zinc-200 placeholder-zinc-500 outline-none transition-colors resize-none"
            placeholder="Type something..."
          />
        </div>

        <SectionCard
          className="mb-0"
          header={
            <>
              <span className="text-xs text-zinc-400">{t("smalltext.outputLabel")}</span>
              <CopyButton
                textToCopy={output}
                disabled={!output}
                className="text-xs text-zinc-400 hover:text-white transition-colors disabled:opacity-30"
                successMessage={t("common.copied")}
              >
                {t("common.copy")}
              </CopyButton>
            </>
          }
          bodyClassName="p-5 min-h-[64px]"
        >
          <p className="text-base text-white leading-relaxed break-all select-all font-mono">
            {output || <span className="text-zinc-500">{t("smalltext.outputPlaceholder")}</span>}
          </p>
        </SectionCard>

        <details className="mt-6 group">
          <summary className="cursor-pointer text-xs text-zinc-400 hover:text-zinc-200 transition-colors list-none flex items-center gap-1.5 font-medium">
            <svg className="h-3.5 w-3.5 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {t("smalltext.charMap")}
          </summary>
          <div className="mt-3 rounded-2xl bg-white/[0.025] p-5">
            <div className="grid grid-cols-6 sm:grid-cols-9 gap-2.5 text-xs font-mono text-center">
              {Object.entries({a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ꜰ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"ѕ",t:"ᴛ",u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ"}).map(([from, to]) => (
                <div key={from} className="flex flex-col items-center gap-1 p-1.5 rounded-xl bg-white/[0.02]">
                  <span className="text-zinc-500">{from}</span>
                  <span className="text-white font-medium">{to}</span>
                </div>
              ))}
            </div>
          </div>
        </details>
      </motion.div>
    </div>
  );
}
