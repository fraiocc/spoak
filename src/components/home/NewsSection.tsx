"use client";

import React from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { IconSettings, IconSparkle } from "@/components/ui/Icons";
import SettingsModal from "@/components/layout/SettingsModal";

export default function NewsSection() {
  const { t } = useTranslation();
  const [mounted, setMounted] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  return (
    <>
      <section className="py-24 px-6 relative">
        <div className="mx-auto max-w-[1000px]">

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <Card className="relative overflow-hidden rounded-[2rem] glass-panel border border-glass-border">

              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/[0.03] to-transparent pointer-events-none" />

              <div className="grid gap-10 p-8 md:grid-cols-2 md:gap-14 md:p-14">

                <div className="flex flex-col justify-center">
                  <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/5 bg-white/[0.02] px-4 py-1.5 text-xs font-medium text-zinc-300 self-start shadow-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    {mounted ? "New Feature" : ""}
                  </div>

                  <h2 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.15] mb-6">
                    Quick Access{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-light drop-shadow-[0_0_15px_rgba(111,81,218,0.2)]">
                      Mode
                    </span>
                  </h2>

                  <p className="text-zinc-400 text-lg mb-10 leading-relaxed font-light tracking-wide">
                    {mounted ? t("settings.quickAccessDesc") : "Open tools in modal instead of navigating to page"}. Enable it in Settings for a seamless workflow without leaving your current context.
                  </p>

                  <div className="flex flex-wrap gap-4">
                    <Button variant="primary" onClick={() => setSettingsOpen(true)} className="rounded-full px-6 py-3 text-sm font-semibold shadow-[0_0_15px_rgba(111,81,218,0.2)] hover:shadow-[0_0_25px_rgba(111,81,218,0.4)] transition-all">
                      <IconSettings className="h-4 w-4 mr-2" />
                      {mounted ? t("nav.settings") : "Settings"}
                    </Button>
                  </div>
                </div>

                <div className="relative flex items-center justify-center">
                  <div className="relative w-full max-w-sm">
                    <div className="absolute inset-0 -z-10 blur-[80px]">
                      <div className="absolute inset-0 bg-primary/[0.04] rounded-full" />
                    </div>

                    <div className="relative rounded-[1.5rem] glass-panel-heavy border border-glass-border p-8 text-left group hover:bg-white/[0.03] transition-colors duration-300">
                      <div className="space-y-6">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl glass-panel border border-glass-border text-primary group-hover:text-primary-light transition-colors shadow-inner">
                            <IconSparkle className="h-6 w-6" />
                          </div>
                          <div>
                            <p className="text-base font-semibold text-white">Quick Access</p>
                            <p className="text-xs text-zinc-500 font-medium mt-0.5">Modal-based tools</p>
                          </div>
                        </div>

                        <div className="h-px w-full bg-white/5" />

                        <div className="space-y-3.5 text-sm text-zinc-400 font-light">
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                            <span>Faster, uninterrupted workflow</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                            <span>No page navigation required</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-600" />
                            <span>Draggable floating windows</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </Card>
          </motion.div>

        </div>
      </section>
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
