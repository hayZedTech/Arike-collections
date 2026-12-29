import { ImageResponse } from "next/og";

export const alt = "ArikeCollections — Curated Fashion, Global Imports & Everyday Luxury";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #FFFFFF 0%, #F0F9FF 55%, #E0F2FE 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "22px",
          }}
        >
          <div
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "24px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "linear-gradient(135deg, #0369A1 0%, #0284C7 52%, #0EA5E9 100%)",
              boxShadow: "0 16px 36px rgba(2, 132, 199, 0.28)",
            }}
          >
            <svg
              width="58"
              height="58"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M23 23.5V19C23 14 27 10.5 32 10.5C37 10.5 41 14 41 19V23.5"
                stroke="#FFFFFF"
                strokeWidth="3.8"
                strokeLinecap="round"
              />
              <path
                d="M16 23.5H48L51.5 49.5C51.8 52 49.9 54 47.4 54H16.6C14.1 54 12.2 52 12.5 49.5L16 23.5Z"
                fill="rgba(255,255,255,0.16)"
                stroke="#FFFFFF"
                strokeWidth="3.4"
                strokeLinejoin="round"
              />
              <path
                d="M24.2 46.5L32 29.5L39.8 46.5"
                stroke="#FFFFFF"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M27 41.2H37"
                stroke="#FFFFFF"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
              <path
                d="M50 8.5L51.4 12.1L55 13.5L51.4 14.9L50 18.5L48.6 14.9L45 13.5L48.6 12.1L50 8.5Z"
                fill="#FFFFFF"
              />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
              <span
                style={{
                  fontSize: "48px",
                  fontWeight: 800,
                  color: "#0F172A",
                  letterSpacing: "-0.02em",
                }}
              >
                Arike
              </span>
              <span
                style={{
                  fontSize: "34px",
                  fontWeight: 800,
                  color: "#0284C7",
                }}
              >
                Collections
              </span>
            </div>
            <span
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "#0369A1",
                letterSpacing: "0.24em",
                textTransform: "uppercase",
              }}
            >
              CURATED STYLE & GLOBAL TRADE
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "54px",
              fontWeight: 800,
              color: "#0F172A",
              lineHeight: 1.12,
              maxWidth: "920px",
            }}
          >
            Fashion, Chinese Imports, Beauty &amp; Everyday Luxury.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#334155",
              maxWidth: "820px",
            }}
          >
            Retail &amp; Wholesale • NGN Default + USD, LRD, GBP &amp; Global
            Currencies • Nigeria &amp; Worldwide Delivery
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 28px",
              borderRadius: "999px",
              background: "linear-gradient(90deg, #0284C7 0%, #0EA5E9 100%)",
              color: "#FFFFFF",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            Shop ArikeCollections
          </div>
          <div
            style={{
              fontSize: "18px",
              fontWeight: 700,
              color: "#0284C7",
            }}
          >
            WhatsApp: +2349015151503
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
