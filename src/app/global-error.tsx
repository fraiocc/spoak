"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, backgroundColor: "#0c0c0f", fontFamily: "system-ui, sans-serif", color: "#fff" }}>
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", minHeight: "100vh", padding: "24px"
        }}>
          <div style={{
            background: "#111115",
            borderRadius: "40px", padding: "48px 40px",
            maxWidth: "420px", width: "100%", display: "flex", flexDirection: "column", 
            alignItems: "center", textAlign: "center",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
          }}>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              borderRadius: "9999px", background: "rgba(244, 63, 94, 0.1)",
              padding: "4px 12px", fontSize: "12px", fontWeight: 600, color: "#fb7185",
              marginBottom: "16px"
            }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "9999px", background: "#f43f5e" }} />
              Critical Error
            </div>

            <h1 style={{ fontSize: "24px", fontWeight: 800, color: "#fff", margin: "0 0 8px", letterSpacing: "-0.02em" }}>
              Kritik Bir Hata Oluştu
            </h1>

            <p style={{ fontSize: "14px", color: "#d4d4d8", maxWidth: "300px", margin: "0 0 32px", lineHeight: 1.6 }}>
              Uygulama beklenmedik bir hatayla karşılaştı. Sayfayı yenilemeyi deneyebilirsiniz.
            </p>

            <button
              onClick={reset}
              style={{
                borderRadius: "16px", border: "none",
                background: "#4f46e5", padding: "14px 28px", width: "100%",
                fontSize: "13px", fontWeight: 700, color: "#fff", cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = "#4338ca"; }}
              onMouseOut={(e) => { e.currentTarget.style.background = "#4f46e5"; }}
            >
              Tekrar Dene
            </button>

            {error.digest && (
              <div style={{ marginTop: "24px", padding: "10px 16px", background: "#0a0a0d", borderRadius: "16px", width: "100%", boxSizing: "border-box" }}>
                <p style={{ margin: 0, fontSize: "11px", color: "#a1a1aa", fontFamily: "monospace", wordBreak: "break-all" }}>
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
