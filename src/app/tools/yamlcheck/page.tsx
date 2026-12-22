"use client";

import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { AlertCircle, CheckCircle2, FileText, Upload, Wand2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { SAMPLE_YAML, validateYaml } from "@/lib/yamlValidator";

export default function YamlCheckPage() {
  const { t } = useTranslation();
  const toast = useToast();
  const [content, setContent] = useState(SAMPLE_YAML);
  const fileRef = useRef<HTMLInputElement>(null);

  const issues = useMemo(() => validateYaml(content), [content]);

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setContent(reader.result);
    };
    reader.readAsText(file);
  }

  function convertTabs() {
    setContent((prev) => prev.replace(/\t/g, "  "));
    toast.success(t("yamlcheck.tabsFixed"));
  }

  return (
    <ToolShell
      toolKey="yamlcheck"
      action={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="md" onClick={convertTabs}>
            <span className="inline-flex items-center gap-2">
              <Wand2 className="h-4 w-4" />
              <span>{t("yamlcheck.fixTabs")}</span>
            </span>
          </Button>
          <Button variant="primary" size="md" onClick={() => fileRef.current?.click()}>
            <span className="inline-flex items-center gap-2">
              <Upload className="h-4 w-4" />
              <span>{t("yamlcheck.upload")}</span>
            </span>
          </Button>
        </div>
      }
    >
      <input
        ref={fileRef}
        type="file"
        accept=".yml,.yaml,.txt"
        onChange={handleFile}
        className="hidden"
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4 lg:col-span-7">
          <Textarea
            id="yaml-input"
            rows={14}
            label={t("yamlcheck.input")}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            spellCheck={false}
            className="font-mono text-[13px] leading-relaxed resize-y"
            headerRight={
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setContent(SAMPLE_YAML)}>
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    <span>{t("yamlcheck.loadSample")}</span>
                  </span>
                </Button>
                <CopyButton text={content} variant="secondary" size="sm" />
              </div>
            }
          />
        </Panel>

        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4 lg:col-span-5">
          {issues.length === 0 ? (
            <div className="flex items-center gap-3 rounded-[22px] bg-emerald-500/12 p-5 text-[14px] font-medium text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{t("yamlcheck.valid")}</span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2.5 rounded-[20px] bg-red-500/12 px-4 py-3 text-[14px] font-medium text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{t("yamlcheck.issuesFound", { count: issues.length })}</span>
              </div>

              <div className="space-y-2 max-h-[420px] overflow-y-auto">
                {issues.map((issue, idx) => (
                  <div
                    key={`${issue.line}-${issue.col}-${idx}`}
                    className="rounded-[20px] bg-black/50 p-4 space-y-1"
                  >
                    <span className="inline-block rounded-full bg-red-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-red-300">
                      {t("yamlcheck.lineCol", { line: issue.line, col: issue.col })}
                    </span>
                    <p className="text-[13px] leading-relaxed text-[var(--label)]">
                      {issue.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Panel>
      </div>
    </ToolShell>
  );
}
