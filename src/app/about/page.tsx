"use client";

import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { IconCode, IconUsers, IconExternalLink, IconSparkle, IconGithub, IconDiscord } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, scale: 0.95, y: 15 },
  whileInView: { opacity: 1, scale: 1, y: 0 },
  viewport: { once: true },
  transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
});

export default function AboutPage() {
  const { t } = useTranslation();

  const techStack = [
    { name: "Next.js 16",      color: "border-zinc-400/20 bg-zinc-400/10 text-zinc-300" },
    { name: "TypeScript",      color: "border-blue-500/20 bg-blue-500/10 text-blue-400" },
    { name: "Tailwind CSS v4", color: "border-cyan-500/20 bg-cyan-500/10 text-cyan-400" },
    { name: "Framer Motion",   color: "border-purple-500/20 bg-purple-500/10 text-purple-400" },
    { name: "i18next",         color: "border-teal-500/20 bg-teal-500/10 text-teal-400" },
    { name: "Rust",            color: "border-orange-500/20 bg-orange-500/10 text-orange-400" },
    { name: "Axum 0.7",        color: "border-zinc-500/20 bg-zinc-500/10 text-zinc-400" },
    { name: "Tokio 1",         color: "border-primary/20 bg-primary/10 text-primary-light" },
  ];

  return (
    <div className="relative min-h-screen bg-transparent overflow-hidden selection:bg-primary/30 pt-4 pb-24">
      
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[-1] flex justify-center items-center">
        <div className="absolute top-[10%] right-[10%] w-[30%] h-[30%] bg-primary/10 blur-[150px] rounded-full opacity-20" />
        <div className="absolute bottom-[10%] left-[10%] w-[30%] h-[30%] bg-[#01c0a6]/10 blur-[150px] rounded-full opacity-15" />
      </div>

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 pt-16">
        
        <div className="grid grid-cols-1 md:grid-cols-12 auto-rows-[minmax(280px,auto)] gap-6">

          <motion.div {...fadeUp(0)} className="md:col-span-8 md:row-span-2 relative rounded-[2.5rem] border border-glass-border glass-panel p-10 md:p-14 flex flex-col justify-center overflow-hidden group hover:border-primary/30 transition-all duration-300">
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none rotate-12 scale-150 transition-transform duration-1000 group-hover:scale-[1.8] group-hover:rotate-45">
              <IconSparkle className="w-96 h-96 text-primary" />
            </div>
            
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true" />
                {t("about.badge")}
              </div>
              <h1 className="text-2xl sm:text-4xl font-bold text-white mb-2">
                {t("about.title")}
              </h1>
              <p className="text-sm text-zinc-500 max-w-2xl leading-relaxed mb-10">
                {t("about.description")}
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Button href="https://github.com/spoakk" variant="secondary" className="rounded-full px-8 py-3.5 text-sm font-semibold glass-button border border-glass-border hover:text-white transition-all">
                  <IconGithub className="h-4 w-4 mr-2" />
                  GitHub
                </Button>
                <Button href="https://fraio.cc" variant="primary" className="rounded-full px-8 py-3.5 text-sm font-semibold shadow-none hover:shadow-[0_0_20px_rgba(111,81,218,0.3)] transition-all">
                  <IconSparkle className="h-4 w-4 mr-2" />
                  {t("about.visitHeraNW")}
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="md:col-span-4 md:row-span-2 relative rounded-[2.5rem] border border-glass-border glass-panel p-10 flex flex-col items-center justify-center overflow-hidden group hover:border-primary/40 transition-colors duration-500 shadow-none">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.02] to-transparent opacity-50" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <a href="https://fraio.cc" target="_blank" rel="noreferrer" className="relative block group/logo mb-8">
                <div className="absolute inset-0 bg-[#01c0a6] rounded-[2rem] blur-xl opacity-10 group-hover/logo:opacity-30 transition-opacity duration-500" />
                <div className="w-32 h-32 rounded-[2rem] bg-[#09090b] border border-white/5 flex items-center justify-center relative z-10 transform group-hover/logo:scale-105 transition-transform duration-500 shadow-inner">
                  <div className="h-16 w-16 bg-[#01c0a6] drop-shadow-sm" style={{ WebkitMaskImage: "url(/fraio.svg)", maskImage: "url(/fraio.svg)", maskSize: "contain", maskRepeat: "no-repeat", maskPosition: "center" }} />
                </div>
              </a>
              <h2 className="text-2xl font-semibold tracking-tight text-white mb-2">
                 <span className="text-primary">Fraio</span>
              </h2>
              <p className="text-zinc-500 text-[13px] font-light leading-relaxed mb-6 px-4">
                {t("about.heranwDesc")}
              </p>
              <div className="inline-flex flex-col items-center gap-1 rounded-2xl bg-white/[0.02] border border-white/5 px-6 py-2.5 backdrop-blur-md hover:bg-white/[0.04] transition-colors">
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-widest">Server IP</span>
                <span className="text-primary font-mono font-medium tracking-wide text-sm">play.fraio.cc</span>
              </div>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.2)} className="md:col-span-4 md:row-span-1 rounded-[2.5rem] border border-glass-border glass-panel p-8 flex flex-col justify-between hover:border-white/10 transition-colors group">
            <div>
              <div className="w-12 h-12 rounded-xl glass-panel-heavy border border-glass-border flex items-center justify-center mb-6 text-zinc-400 group-hover:text-white transition-all duration-300">
                <IconCode className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-white mb-3">{t("about.openSource")}</h3>
              <p className="text-zinc-500 text-[13px] font-light leading-relaxed">
                {t("about.openSourceDesc")}
              </p>
            </div>
            <a href="https://github.com/spoakk" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[13px] font-medium text-zinc-400 group-hover:text-white transition-colors mt-6">
              {t("about.viewGithub")}
              <IconExternalLink className="h-3.5 w-3.5" />
            </a>
          </motion.div>

          <motion.div {...fadeUp(0.3)} className="md:col-span-4 md:row-span-1 rounded-[2.5rem] border border-glass-border glass-panel p-8 flex flex-col justify-between hover:border-primary/30 transition-all group">
            <div>
              <div className="w-12 h-12 rounded-xl glass-panel-heavy border border-glass-border flex items-center justify-center mb-6 text-primary group-hover:text-primary-light transition-all duration-300">
                <IconUsers className="h-5 w-5" />
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-white mb-3">{t("about.community")}</h3>
              <p className="text-zinc-500 text-[13px] font-light leading-relaxed">
                {t("about.communityDesc")}
              </p>
            </div>
          </motion.div>

          <motion.div {...fadeUp(0.4)} className="md:col-span-4 md:row-span-1 rounded-[2.5rem] border border-glass-border glass-panel p-8 flex flex-col justify-center gap-4 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full group-hover:bg-primary/10 transition-colors" />
             <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-2 z-10">Connect</h3>
             <div className="flex gap-4 z-10">
               <a href="https://discord.gg/heranw" target="_blank" rel="noreferrer" className="flex-1 h-14 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-indigo-400 hover:bg-indigo-500/10 hover:border-indigo-500/30 transition-all duration-300">
                 <IconDiscord className="h-5 w-5" />
               </a>
               <a href="https://github.com/spoakk" target="_blank" rel="noreferrer" className="flex-1 h-14 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-zinc-400 hover:bg-white/5 hover:border-white/10 hover:text-white transition-all duration-300">
                 <IconGithub className="h-5 w-5" />
               </a>
             </div>
             <p className="text-[11px] text-zinc-600 font-light mt-2 z-10">&copy; {new Date().getFullYear()} Fraio Network. All rights reserved.</p>
          </motion.div>

          <motion.div {...fadeUp(0.5)} className="md:col-span-12 md:row-span-1 rounded-[2.5rem] border border-glass-border glass-panel p-10 flex flex-col md:flex-row items-center justify-between gap-10 overflow-hidden relative">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent pointer-events-none" />
            <div className="shrink-0 text-center md:text-left z-10">
              <h2 className="text-xl font-semibold tracking-tight text-white mb-2">{t("about.techStack")}</h2>
              <p className="text-zinc-500 text-[13px] font-light">Powered by modern technologies</p>
            </div>
            
            <div className="flex-1 flex flex-wrap justify-center md:justify-end gap-2.5 z-10">
              {techStack.map((tech) => (
                <div
                  key={tech.name}
                  className={`rounded-xl border px-3.5 py-1.5 flex items-center transition-all cursor-default hover:bg-opacity-20 ${tech.color}`}
                >
                  <span className="text-[12px] font-medium tracking-wide">{tech.name}</span>
                </div>
              ))}
            </div>
          </motion.div>

        </div>

      </div>
    </div>
  );
}
