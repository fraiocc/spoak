"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/ui/CopyButton";
import { SectionCard } from "@/components/ui/Card";

function CoordField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex-1">
      <label className="block text-[11px] font-semibold text-zinc-400 mb-1.5 uppercase tracking-wider">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0"
        className="w-full rounded-2xl bg-white/[0.04] hover:bg-white/[0.06] focus:bg-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none transition-colors [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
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
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#0d0d11] p-4 mt-4">
      <div className="flex gap-3 sm:gap-6 flex-1 text-center">
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-0.5 tracking-wider">{labelX}</p>
          <p className={`text-base sm:text-lg font-bold font-mono ${empty ? "text-zinc-600" : "text-white"}`}>
            {empty ? "—" : x ?? "—"}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-0.5 tracking-wider">{labelY}</p>
          <p className={`text-base sm:text-lg font-bold font-mono ${y === null ? "text-zinc-600" : "text-white"}`}>
            {y === null ? "—" : y}
          </p>
        </div>
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-zinc-500 mb-0.5 tracking-wider">{labelZ}</p>
          <p className={`text-base sm:text-lg font-bold font-mono ${empty ? "text-zinc-600" : "text-white"}`}>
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
    <div className="min-h-screen px-6 py-10 md:py-12 max-w-2xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

        <div className="mb-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-400 mb-3">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
            {t("nethercoords.badge") || "Calculator"}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t("nethercoords.title") || "Nether Coordinates"}</h1>
          <p className="mt-1 text-sm text-zinc-400">{t("nethercoords.description") || "Convert coordinates and calculate distances."}</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-4">

            <SectionCard className="flex-1" bodyClassName="p-5">
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <span className="text-base">🌍</span>
                  <p className="text-sm font-semibold text-white">{t("nethercoords.overworld") || "Overworld"}</p>
                </div>
                {owToN.x !== null && (
                  <CopyButton
                    textToCopy={`X: ${owToN.x ?? "?"} Y: ${owToN.y ?? "?"} Z: ${owToN.z ?? "?"}`}
                    title={t("common.copy")}
                    className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-colors"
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

            <div className="flex md:flex-col items-center justify-center gap-2 text-zinc-500 font-mono text-xs my-1 md:my-0">
              <span className="md:-rotate-90 font-semibold">8:1</span>
              <svg className="h-4 w-4 md:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>

            <SectionCard className="flex-1" bodyClassName="p-5">
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-white/[0.04]">
                <div className="flex items-center gap-2">
                  <span className="text-base">🔥</span>
                  <p className="text-sm font-semibold text-white">{t("nethercoords.nether") || "Nether"}</p>
                </div>
                {nToOw.x !== null && (
                  <CopyButton
                    textToCopy={`X: ${nToOw.x ?? "?"} Y: ${nToOw.y ?? "?"} Z: ${nToOw.z ?? "?"}`}
                    title={t("common.copy")}
                    className="h-8 w-8 flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-400 hover:text-white transition-colors"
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

        <SectionCard className="mt-6" bodyClassName="p-6">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-white">{t("nethercoords.distanceTitle")}</h2>
            <p className="text-xs text-zinc-400 mt-1">{t("nethercoords.distanceDesc")}</p>
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1 space-y-2.5">
              <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">{t("nethercoords.locationA")}</p>
              <div className="flex gap-2">
                <CoordField label="X" value={aX} onChange={setAx} />
                <CoordField label="Y" value={aY} onChange={setAy} />
                <CoordField label="Z" value={aZ} onChange={setAz} />
              </div>
            </div>

            <div className="flex-1 space-y-2.5">
              <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider">{t("nethercoords.locationB")}</p>
              <div className="flex gap-2">
                <CoordField label="X" value={bX} onChange={setBx} />
                <CoordField label="Y" value={bY} onChange={setBy} />
                <CoordField label="Z" value={bZ} onChange={setBz} />
              </div>
            </div>
          </div>

          {distance && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mt-6 flex flex-col items-center justify-center p-5 rounded-2xl bg-white/[0.03]">
              <p className="text-xs text-zinc-400 mb-1">{t("nethercoords.distanceBetween")}</p>
              <p className="text-2xl sm:text-3xl font-mono font-bold text-white"><span className="text-indigo-400">{distance}</span> {t("nethercoords.blocks")}</p>
            </motion.div>
          )}
        </SectionCard>

        <details className="mt-6 group">
          <summary className="cursor-pointer text-xs text-zinc-400 hover:text-zinc-200 transition-colors list-none flex items-center gap-1.5 font-medium">
            <svg className="h-3.5 w-3.5 transition-transform group-open:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            {t("nethercoords.howItWorks") || "How it works"}
          </summary>
          <div className="mt-3 rounded-2xl bg-white/[0.025] p-5 text-xs text-zinc-400 space-y-2 leading-relaxed">
            <p>{t("nethercoords.howDesc") || "The Nether is 1/8th the scale of the Overworld. One block traveled in the Nether equals 8 blocks in the Overworld."}</p>
            <p className="font-mono text-zinc-300">{t("nethercoords.formulaOwToN") || "Overworld / 8 = Nether"}</p>
            <p className="font-mono text-zinc-300">{t("nethercoords.formulaNToOw") || "Nether * 8 = Overworld"}</p>
            <p className="mt-2 text-amber-400/90">{t("nethercoords.yNote") || "Note: The Y-axis (height) always remains 1:1."}</p>
          </div>
        </details>

      </motion.div>
    </div>
  );
}
