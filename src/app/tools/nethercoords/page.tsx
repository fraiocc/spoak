"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/ui/CopyButton";
import { SectionCard } from "@/components/ui/Card";

function CoordField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex-1">
      <label className="block text-[11px] font-medium text-zinc-500 mb-1.5 uppercase tracking-wider">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
        className="w-full rounded-[1rem] glass-panel border border-glass-border px-3 py-2 text-sm text-white placeholder-zinc-600 focus:border-primary/50 focus:outline-none transition-all shadow-inner [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
    </div>
  );
}

function ResultRow({ labelX, labelY, labelZ, x, y, z }: {
  labelX: string; labelY: string; labelZ: string;
  x: number | null; y: number | null; z: number | null;
}) {
  const empty = x === null && z === null;
  return (
    <div className="flex items-center justify-between gap-4 rounded-[1.25rem] glass-panel border border-glass-border px-4 sm:px-5 py-4 mt-4 relative">
      <div className="flex gap-3 sm:gap-6 flex-1">
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-0.5 tracking-widest">{labelX}</p>
          <p className={`text-lg sm:text-xl font-bold font-mono break-all ${empty ? "text-zinc-600" : "text-white"}`}>
            {empty ? "—" : x ?? "—"}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-0.5 tracking-widest">{labelY}</p>
          <p className={`text-lg sm:text-xl font-bold font-mono break-all ${y === null ? "text-zinc-600" : "text-white"}`}>
            {y === null ? "—" : y}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-0.5 tracking-widest">{labelZ}</p>
          <p className={`text-lg sm:text-xl font-bold font-mono break-all ${empty ? "text-zinc-600" : "text-white"}`}>
            {empty ? "—" : z ?? "—"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function NetherCoordsPage() {
  const { t } = useTranslation();

  const [owX, setOwX] = useState("");
  const [owY, setOwY] = useState("");
  const [owZ, setOwZ] = useState("");
  const [nX, setNX] = useState("");
  const [nY, setNY] = useState("");
  const [nZ, setNZ] = useState("");

  const owToN = {
    x: owX !== "" && !isNaN(+owX) ? Math.round(+owX / 8) : null,
    y: owY !== "" && !isNaN(+owY) ? Math.round(+owY) : null,
    z: owZ !== "" && !isNaN(+owZ) ? Math.round(+owZ / 8) : null,
  };
  const nToOw = {
    x: nX !== "" && !isNaN(+nX) ? Math.round(+nX * 8) : null,
    y: nY !== "" && !isNaN(+nY) ? Math.round(+nY) : null,
    z: nZ !== "" && !isNaN(+nZ) ? Math.round(+nZ * 8) : null,
  };

  const [aX, setAx] = useState("");
  const [aY, setAy] = useState("");
  const [aZ, setAz] = useState("");
  const [bX, setBx] = useState("");
  const [bY, setBy] = useState("");
  const [bZ, setBz] = useState("");

  const calculateDistance = () => {
    if (!aX || !aY || !aZ || !bX || !bY || !bZ) return null;
    const dx = +bX - +aX;
    const dy = +bY - +aY;
    const dz = +bZ - +aZ;
    return Math.sqrt(dx * dx + dy * dy + dz * dz).toFixed(2);
  };

  const distance = calculateDistance();

  return (
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {t("nethercoords.badge") || "Calculator"}
          </span>
          <h1 className="text-2xl font-bold text-white">{t("nethercoords.title") || "Nether Coordinates"}</h1>
          <p className="mt-1 text-sm text-zinc-500">{t("nethercoords.description") || "Convert coordinates and calculate distances."}</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">

            <SectionCard className="flex-1" bodyClassName="p-5">
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="text-base">🌍</span>
                  <p className="text-sm font-semibold text-white">{t("nethercoords.overworld") || "Overworld"}</p>
                </div>
                {owToN.x !== null && (
                  <CopyButton
                    textToCopy={`X: ${owToN.x ?? "?"} Y: ${owToN.y ?? "?"} Z: ${owToN.z ?? "?"}`}
                    title={t("common.copy")}
                    className="shrink-0 h-8 w-8 flex items-center justify-center rounded-[0.6rem] bg-white/[0.02] border border-white/5 text-zinc-400 hover:bg-white/[0.06] hover:text-white hover:border-white/10 hover:scale-105 active:scale-95 transition-all shadow-sm"
                  />
                )}
              </div>
              <div className="flex gap-2">
                <CoordField label="X" value={owX} onChange={setOwX} />
                <CoordField label="Y" value={owY} onChange={setOwY} />
                <CoordField label="Z" value={owZ} onChange={setOwZ} />
              </div>
              <ResultRow
                labelX="NX" labelY="NY" labelZ="NZ"
                x={owToN.x} y={owToN.y} z={owToN.z}
              />
            </SectionCard>

            <div className="flex md:flex-col items-center justify-center gap-2 text-zinc-600 font-mono text-xs my-2 md:my-0">
              <span className="md:-rotate-90">8:1</span>
              <svg className="h-4 w-4 md:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>

            <SectionCard className="flex-1" bodyClassName="p-5">
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="text-base">🔥</span>
                  <p className="text-sm font-semibold text-white">{t("nethercoords.nether") || "Nether"}</p>
                </div>
                {nToOw.x !== null && (
                  <CopyButton
                    textToCopy={`X: ${nToOw.x ?? "?"} Y: ${nToOw.y ?? "?"} Z: ${nToOw.z ?? "?"}`}
                    title={t("common.copy")}
                    className="shrink-0 h-8 w-8 flex items-center justify-center rounded-[0.6rem] bg-white/[0.02] border border-white/5 text-zinc-400 hover:bg-white/[0.06] hover:text-white hover:border-white/10 hover:scale-105 active:scale-95 transition-all shadow-sm"
                  />
                )}
              </div>
              <div className="flex gap-2">
                <CoordField label="X" value={nX} onChange={setNX} />
                <CoordField label="Y" value={nY} onChange={setNY} />
                <CoordField label="Z" value={nZ} onChange={setNZ} />
              </div>
              <ResultRow
                labelX="OX" labelY="OY" labelZ="OZ"
                x={nToOw.x} y={nToOw.y} z={nToOw.z}
              />
            </SectionCard>

          </div>
        </div>

        <SectionCard className="mt-8" bodyClassName="p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-white">3D Distance Calculator</h2>
            <p className="text-xs text-zinc-500 mt-1">Check how far apart two portals or locations are.</p>
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1 space-y-3">
              <p className="text-xs font-medium text-primary">Location A</p>
              <div className="flex gap-2">
                <CoordField label="X" value={aX} onChange={setAx} />
                <CoordField label="Y" value={aY} onChange={setAy} />
                <CoordField label="Z" value={aZ} onChange={setAz} />
              </div>
            </div>

            <div className="flex-1 space-y-3">
              <p className="text-xs font-medium text-amber-500">Location B</p>
              <div className="flex gap-2">
                <CoordField label="X" value={bX} onChange={setBx} />
                <CoordField label="Y" value={bY} onChange={setBy} />
                <CoordField label="Z" value={bZ} onChange={setBz} />
              </div>
            </div>
          </div>

          {distance && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 flex flex-col items-center justify-center p-5 rounded-[1.5rem] bg-white/5 border border-white/10">
              <p className="text-xs text-zinc-400 mb-1">Distance between points</p>
              <p className="text-3xl font-mono font-bold text-white"><span className="text-primary">{distance}</span> blocks</p>
            </motion.div>
          )}
        </SectionCard>

        <details className="mt-6 group">
          <summary className="cursor-pointer text-xs text-zinc-600 hover:text-zinc-400 transition-colors list-none flex items-center gap-1.5">
            <svg className="h-3 w-3 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {t("nethercoords.howItWorks") || "How it works"}
          </summary>
          <div className="mt-4 rounded-[1.5rem] glass-panel border border-glass-border p-5 text-xs text-zinc-500 space-y-2 leading-relaxed">
            <p>{t("nethercoords.howDesc") || "The Nether is 1/8th the scale of the Overworld. One block traveled in the Nether equals 8 blocks in the Overworld."}</p>
            <p className="font-mono text-zinc-400">{t("nethercoords.formulaOwToN") || "Overworld / 8 = Nether"}</p>
            <p className="font-mono text-zinc-400">{t("nethercoords.formulaNToOw") || "Nether * 8 = Overworld"}</p>
            <p className="mt-2 text-amber-500/80">{t("nethercoords.yNote") || "Note: The Y-axis (height) always remains 1:1."}</p>
          </div>
        </details>

      </motion.div>
    </div>
  );
}
