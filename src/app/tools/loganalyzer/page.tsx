"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, FileText, Trash2, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Textarea } from "@/components/ui/Input";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { SAMPLE_LOG, analyzeLog } from "@/lib/logAnalyzer";
import { cn } from "@/lib/utils";

type FilterMode = "all" | "error" | "warn";

export default function LogAnalyzerPage() {
  const { t } = useTranslation();
  const [raw, setRaw] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const fileRef = useRef<HTMLInputElement>(null);

  const report = useMemo(() => analyzeLog(raw), [raw]);

  const visibleLines = useMemo(() => {
    if (filter === "all") return report.lines;
    return report.lines.filter((line) => line.level === filter);
  }, [report.lines, filter]);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setRaw(reader.result);
    };
    reader.readAsText(file);
  }

  const filterTabs: TabOption<FilterMode>[] = [
    { id: "all", label: t("loganalyzer.filterAll") },
    { id: "error", label: `${t("loganalyzer.filterErrors")} (${report.errorCount})` },
    { id: "warn", label: `${t("loganalyzer.filterWarns")} (${report.warnCount})` },
  ];

  return (
    <ToolShell
      toolKey="loganalyzer"
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="md" onClick={() => setRaw(SAMPLE_LOG)}>
            <span className="inline-flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>{t("loganalyzer.loadSample")}</span>
            </span>
          </Button>
          <Button variant="primary" size="md" onClick={() => fileRef.current?.click()}>
            <span className="inline-flex items-center gap-2">
              <Upload className="h-4 w-4" />
              <span>{t("loganalyzer.upload")}</span>
            </span>
          </Button>
        </div>
      }
    >
      <input
        ref={fileRef}
        type="file"
        accept=".log,.txt"
        onChange={handleFile}
        className="hidden"
      />

      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
          <Textarea
            id="log-input"
            rows={7}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={t("loganalyzer.pastePlaceholder")}
            className="font-mono text-[12px] resize-y"
            headerRight={
              raw ? (
                <Button variant="secondary" size="sm" onClick={() => setRaw("")}>
                  <span className="inline-flex items-center gap-1.5">
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t("loganalyzer.clear")}</span>
                  </span>
                </Button>
              ) : undefined
            }
          />
        </Panel>

        {raw.trim() && (
          <>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: t("loganalyzer.errors"), val: report.errorCount, tone: "text-red-400" },
                { label: t("loganalyzer.warnings"), val: report.warnCount, tone: "text-amber-400" },
                { label: t("loganalyzer.lines"), val: report.lines.length, tone: "text-[var(--label)]" },
              ].map((stat) => (
                <Panel key={stat.label} className="rounded-[24px] p-5 space-y-1">
                  <span className="text-[12px] font-medium text-[var(--label-tertiary)]">
                    {stat.label}
                  </span>
                  <p className={cn("font-mono text-2xl sm:text-3xl font-semibold", stat.tone)}>
                    {stat.val}
                  </p>
                </Panel>
              ))}
            </div>

            <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
              <h2 className="font-display text-[18px] font-semibold text-[var(--label)]">
                {t("loganalyzer.diagnosis")}
              </h2>

              {report.diagnoses.length === 0 ? (
                <div className="flex items-center gap-3 rounded-[20px] bg-white/[0.04] p-4 text-[14px] text-emerald-400">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>{t("loganalyzer.noIssues")}</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {report.diagnoses.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3.5 rounded-[22px] bg-black/50 p-4"
                    >
                      {item.severity === "error" ? (
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                      ) : (
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-[15px] font-semibold text-[var(--label)]">
                            {item.title}
                          </h3>
                          {item.line && (
                            <span className="rounded-full bg-white/[0.07] px-2.5 py-0.5 font-mono text-[11px] text-[var(--label-secondary)]">
                              L{item.line}
                            </span>
                          )}
                        </div>
                        <p className="text-[13px] leading-relaxed text-[var(--label-secondary)]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4">
              <CategoryTabs
                tabs={filterTabs}
                value={filter}
                onChange={setFilter}
                layoutId="log-filter-pill"
              />

              <div className="max-h-[420px] overflow-y-auto rounded-[20px] bg-black/60 p-3 font-mono text-[12px] space-y-1">
                {visibleLines.slice(0, 400).map((line) => (
                  <div
                    key={line.number}
                    className={cn(
                      "flex gap-3 rounded-lg px-2.5 py-1",
                      line.level === "error" && "bg-red-500/12 text-red-300",
                      line.level === "warn" && "bg-amber-500/12 text-amber-200",
                      line.level === "info" && "text-[var(--label-secondary)]"
                    )}
                  >
                    <span className="w-9 shrink-0 text-right text-[var(--label-tertiary)] select-none">
                      {line.number}
                    </span>
                    <span className="break-all whitespace-pre-wrap">{line.text}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}
      </div>
    </ToolShell>
  );
}
