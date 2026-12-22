"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ToolShell } from "@/components/tools/ToolShell";
import { CopyButton } from "@/components/tools/CopyButton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Panel } from "@/components/ui/Panel";
import { Toggle } from "@/components/ui/Toggle";
import { CategoryTabs, type TabOption } from "@/components/ui/CategoryTabs";
import { cn } from "@/lib/utils";

type TargetType = "group" | "user";
type LpAction =
  | "permission set"
  | "permission settemp"
  | "parent add"
  | "parent addtemp"
  | "meta setprefix"
  | "meta setsuffix";

const ACTIONS: { id: LpAction; label: string }[] = [
  { id: "permission set", label: "permission set" },
  { id: "permission settemp", label: "permission settemp" },
  { id: "parent add", label: "parent add" },
  { id: "parent addtemp", label: "parent addtemp" },
  { id: "meta setprefix", label: "meta setprefix" },
  { id: "meta setsuffix", label: "meta setsuffix" },
];

const DURATIONS = ["1h", "12h", "1d", "7d", "30d", "90d"] as const;

export default function LuckPermsPage() {
  const { t } = useTranslation();
  const [targetType, setTargetType] = useState<TargetType>("group");
  const [targetName, setTargetName] = useState("vip");
  const [action, setAction] = useState<LpAction>("permission set");
  const [permission, setPermission] = useState("essentials.fly");
  const [parentGroup, setParentGroup] = useState("vip");
  const [metaValue, setMetaValue] = useState("&a[VIP] ");
  const [priority, setPriority] = useState("100");
  const [allow, setAllow] = useState(true);
  const [duration, setDuration] = useState("30d");
  const [serverCtx, setServerCtx] = useState("");
  const [worldCtx, setWorldCtx] = useState("");
  const [batch, setBatch] = useState<string[]>([]);

  const command = useMemo(() => {
    const cleanTarget = targetName.trim() || (targetType === "group" ? "default" : "Steve");
    const contexts = [
      serverCtx.trim() ? `server=${serverCtx.trim()}` : "",
      worldCtx.trim() ? `world=${worldCtx.trim()}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const parts = ["/lp", targetType, cleanTarget, action];

    if (action === "permission set") {
      parts.push(permission.trim() || "example.perm", String(allow));
    } else if (action === "permission settemp") {
      parts.push(permission.trim() || "example.perm", String(allow), duration.trim() || "7d");
    } else if (action === "parent add") {
      parts.push(parentGroup.trim() || "vip");
    } else if (action === "parent addtemp") {
      parts.push(parentGroup.trim() || "vip", duration.trim() || "30d");
    } else {
      parts.push(priority.trim() || "100", `"${metaValue}"`);
    }

    if (contexts) parts.push(contexts);
    return parts.join(" ");
  }, [
    targetType,
    targetName,
    action,
    permission,
    parentGroup,
    metaValue,
    priority,
    allow,
    duration,
    serverCtx,
    worldCtx,
  ]);

  const targetTabs: TabOption<TargetType>[] = [
    { id: "group", label: t("luckperms.group") },
    { id: "user", label: t("luckperms.user") },
  ];

  const isPerm = action.startsWith("permission");
  const isParent = action.startsWith("parent");
  const isMeta = action.startsWith("meta");
  const isTemp = action.endsWith("temp");

  return (
    <ToolShell
      toolKey="luckperms"
      action={<CopyButton text={command} variant="primary" size="lg" />}
    >
      <div className="space-y-4">
        <Panel className="rounded-[28px] p-5 sm:p-7 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] font-medium text-[var(--label-secondary)]">
              {t("luckperms.output")}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setBatch((prev) => [...prev, command])}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t("luckperms.addQueue")}</span>
                </span>
              </Button>
              <CopyButton text={command} variant="primary" size="sm" />
            </div>
          </div>
          <pre className="overflow-x-auto rounded-[20px] bg-black/60 p-4 font-mono text-[13px] text-[var(--label)] whitespace-pre-wrap break-all">
            {command}
          </pre>
        </Panel>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-5 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
              <div className="space-y-2">
                <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                  {t("luckperms.targetType")}
                </p>
                <CategoryTabs
                  tabs={targetTabs}
                  value={targetType}
                  onChange={setTargetType}
                  layoutId="lp-target-pill"
                />
              </div>
              <Input
                id="lp-target"
                label={t("luckperms.targetName")}
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                className="font-mono"
              />
            </div>

            <div className="space-y-2.5">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("luckperms.action")}
              </p>
              <div className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
                {ACTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAction(item.id)}
                    className={cn(
                      "shrink-0 rounded-full px-4 py-2 font-mono text-[12px] font-medium transition-colors cursor-pointer",
                      action === item.id
                        ? "bg-[#f5f5f7] text-black"
                        : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11] hover:text-[var(--label)]"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {isPerm && (
              <div className="space-y-3">
                <Input
                  id="lp-perm"
                  label={t("luckperms.permission")}
                  value={permission}
                  onChange={(e) => setPermission(e.target.value)}
                  className="font-mono"
                />
                <Toggle label={t("luckperms.allow")} checked={allow} onChange={setAllow} />
              </div>
            )}

            {isParent && (
              <Input
                id="lp-parent"
                label={t("luckperms.parentGroup")}
                value={parentGroup}
                onChange={(e) => setParentGroup(e.target.value)}
                className="font-mono"
              />
            )}

            {isMeta && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[120px_1fr]">
                <Input
                  id="lp-priority"
                  type="number"
                  label={t("luckperms.priority")}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="font-mono"
                />
                <Input
                  id="lp-meta"
                  label={t("luckperms.metaValue")}
                  value={metaValue}
                  onChange={(e) => setMetaValue(e.target.value)}
                  className="font-mono"
                />
              </div>
            )}

            {isTemp && (
              <div className="space-y-2.5">
                <Input
                  id="lp-duration"
                  label={t("luckperms.duration")}
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="font-mono"
                />
                <div className="flex flex-wrap gap-2">
                  {DURATIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDuration(d)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 font-mono text-[12px] font-medium transition-colors cursor-pointer",
                        duration === d
                          ? "bg-[#f5f5f7] text-black"
                          : "bg-white/[0.06] text-[var(--label-secondary)] hover:bg-white/[0.11]"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Input
                id="lp-server"
                label={t("luckperms.serverCtx")}
                value={serverCtx}
                onChange={(e) => setServerCtx(e.target.value)}
                placeholder="survival"
                className="font-mono"
              />
              <Input
                id="lp-world"
                label={t("luckperms.worldCtx")}
                value={worldCtx}
                onChange={(e) => setWorldCtx(e.target.value)}
                placeholder="world_nether"
                className="font-mono"
              />
            </div>
          </Panel>

          <Panel className="rounded-[28px] p-5 sm:p-7 space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[var(--label-secondary)]">
                {t("luckperms.batch", { count: batch.length })}
              </p>
              {batch.length > 0 && (
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setBatch([])}>
                    {t("luckperms.clearBatch")}
                  </Button>
                  <CopyButton text={batch.join("\n")} variant="primary" size="sm" />
                </div>
              )}
            </div>

            {batch.length === 0 ? (
              <div className="rounded-[20px] bg-black/40 p-8 text-center text-[13px] text-[var(--label-tertiary)]">
                {t("luckperms.addQueue")}
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto">
                {batch.map((cmd, idx) => (
                  <div
                    key={`${cmd}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-[18px] bg-black/50 px-4 py-3"
                  >
                    <code className="font-mono text-[12px] text-[var(--label)] break-all">
                      {cmd}
                    </code>
                    <button
                      type="button"
                      onClick={() => setBatch((prev) => prev.filter((_, i) => i !== idx))}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[var(--label-secondary)] hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </ToolShell>
  );
}
