"use client";

import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 pt-6 text-[13px] text-[var(--label-tertiary)]">
      <span className="font-medium text-[var(--label-secondary)]">{t("brand.name")}</span>
      <span>
        {t("meta.tools")} · {t("meta.edition")}
      </span>
    </footer>
  );
}
