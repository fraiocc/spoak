"use client";

import React, { useEffect, useState } from "react";
import BaseModal from "./BaseModal";
import { useQuickAccessContext } from "../providers/QuickAccessProvider";

export function ToolModal() {
  const { openTool, setOpenTool } = useQuickAccessContext();
  const [ToolComponent, setToolComponent] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    if (!openTool) {
      setToolComponent(null);
      return;
    }

    import(`@/app/tools/${openTool}/page`)
      .then((mod) => setToolComponent(() => mod.default))
      .catch(() => setToolComponent(null));
  }, [openTool]);

  return (
    <BaseModal
      open={Boolean(openTool)}
      onClose={() => setOpenTool(null)}
      maxWidth="max-w-5xl"
      className="h-[88vh]"
    >
      <div className="flex-1 min-h-full -mx-6 -my-2">
        {ToolComponent ? (
          <ToolComponent />
        ) : (
          <div className="flex items-center justify-center h-64 text-zinc-500 text-sm">
            Loading...
          </div>
        )}
      </div>
    </BaseModal>
  );
}

export default ToolModal;
