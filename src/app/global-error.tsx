"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#09090b", fontFamily: "system-ui, sans-serif" }}>
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", minHeight: "100vh", padding: "24px"
        }}>
          <div style={{
            background: "rgba(255, 255, 255, 0.02)",
            border: "1px solid rgba(255, 255, 255, 0.05)", 
            borderRadius: "32px", padding: "48px",
            maxWidth: "480px", width: "100%", display: "flex", flexDirection: "column", 
            alignItems: "center", textAlign: "center",
            boxShadow: "0 0 40px rgba(0, 0, 0, 0.5)", backdropFilter: "blur(12px)"
          }}>
            <p style={{ fontSize: "96px", fontWeight: 900, color: "rgba(255, 255, 255, 0.05)", margin: "0 0 16px", lineHeight: 1, letterSpacing: "-0.05em" }}>500</p>
            <h1 style={{ fontSize: "24px", fontWeight: 700, color: "#fff", margin: "0 0 12px" }}>
              Kritik bir hata oluştu
            </h1>
            <p style={{ fontSize: "14px", color: "#a1a1aa", maxWidth: "280px", margin: "0 0 32px", lineHeight: 1.6 }}>
              Uygulama beklenmedik bir hatayla karşılaştı.
            </p>
            <button
              onClick={reset}
              style={{
                borderRadius: "16px", border: "1px solid rgba(255, 255, 255, 0.05)",
                background: "rgba(255, 255, 255, 0.02)", padding: "14px 32px",
                fontSize: "14px", fontWeight: 600, color: "#d4d4d8", cursor: "pointer",
                boxShadow: "inset 0 2px 4px rgba(0, 0, 0, 0.2)", transition: "all 0.3s"
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)"; e.currentTarget.style.color = "#fff"; e.currentTarget.style.transform = "scale(1.02)"; }}
              onMouseOut={(e) => { e.currentTarget.style.background = "rgba(255, 255, 255, 0.02)"; e.currentTarget.style.color = "#d4d4d8"; e.currentTarget.style.transform = "scale(1)"; }}
              onMouseDown={(e) => { e.currentTarget.style.transform = "scale(0.95)"; }}
              onMouseUp={(e) => { e.currentTarget.style.transform = "scale(1.02)"; }}
            >
              Tekrar dene
            </button>
            {error.digest && (
              <div style={{ marginTop: "32px", padding: "12px 16px", background: "rgba(0, 0, 0, 0.4)", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.05)", width: "100%", boxSizing: "border-box", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}>
                <p style={{ margin: 0, fontSize: "12px", color: "#71717a", fontFamily: "monospace", wordBreak: "break-all" }}>
                  Hata Kodu: {error.digest}
                </p>
              </div>
            )}
          </div>
        </div>
      </body>
    </html>
  );
}
