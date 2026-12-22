"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeftRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";

export default function NetherCoordsPage() {
  const { t } = useTranslation();
  const [fromNether, setFromNether] = useState(false);
  const [xInput, setXInput] = useState("1024");
  const [yInput, setYInput] = useState("64");
  const [zInput, setZInput] = useState("-512");

  const xVal = Number.parseFloat(xInput) || 0;
  const yVal = Number.parseFloat(yInput) || 64;
  const zVal = Number.parseFloat(zInput) || 0;

  const outX = fromNether ? Math.round(xVal * 8) : Math.round(xVal / 8);
  const outY = Math.round(yVal);
  const outZ = fromNether ? Math.round(zVal * 8) : Math.round(zVal / 8);

  const tpCommand = `/tp @s ${outX} ${outY} ${outZ}`;

  return (
    <ToolShell
      toolKey="nethercoords"
      action={<CopyButton text={tpCommand} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
            <h2 className="font-display text-[20px] font-semibold text-[var(--label)]">
              {fromNether ? t("nethercoords.nether") : t("nethercoords.overworld")}
            </h2>
            <div className="grid grid-cols-3 gap-3">
              <Input
                id="coord-x"
                type="number"
                label="X"
                value={xInput}
                onChange={(e) => setXInput(e.target.value)}
                className="font-mono"
              />
              <Input
                id="coord-y"
                type="number"
                label="Y"
                value={yInput}
                onChange={(e) => setYInput(e.target.value)}
                className="font-mono"
              />
              <Input
                id="coord-z"
                type="number"
                label="Z"
                value={zInput}
                onChange={(e) => setZInput(e.target.value)}
                className="font-mono"
              />
            </div>
          </Panel>

          <div className="flex items-center justify-center">
            <motion.button
              type="button"
              whileTap={{ scale: 0.88, rotate: 180 }}
              onClick={() => setFromNether((v) => !v)}
              aria-label={t("nethercoords.swap")}
              className="ui-button flex h-14 w-14 items-center justify-center rounded-full text-[var(--label)] cursor-pointer"
            >
              <ArrowLeftRight className="h-5 w-5 rotate-90 lg:rotate-0 transition-transform" />
            </motion.button>
          </div>

          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
            <h2 className="font-display text-[20px] font-semibold text-[var(--label)]">
              {fromNether ? t("nethercoords.overworld") : t("nethercoords.nether")}
            </h2>
            <div className="grid grid-cols-3 gap-3">
              {[
                { axis: "X", val: outX },
                { axis: "Y", val: outY },
                { axis: "Z", val: outZ },
              ].map((item) => (
                <div
                  key={item.axis}
                  className="rounded-[20px] bg-black/50 p-4 space-y-1"
                >
                  <span className="text-[12px] font-medium text-[var(--label-tertiary)]">
                    {item.axis}
                  </span>
                  <p className="font-mono text-[20px] font-semibold text-[var(--label)]">
                    {item.val}
                  </p>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <Panel className="rounded-[28px] p-5 sm:p-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 min-w-0">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("nethercoords.tpCommand")}
            </p>
            <code className="block font-mono text-[15px] text-[var(--label)]">
              {tpCommand}
            </code>
            <p className="text-[13px] text-[var(--label-tertiary)] pt-1">
              {t("nethercoords.portalNote")}
            </p>
          </div>
          <CopyButton text={tpCommand} variant="primary" size="lg" className="shrink-0" />
        </Panel>
      </div>
    </ToolShell>
  );
}
