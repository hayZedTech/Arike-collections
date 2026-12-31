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
                d="M31.5 12L15.5 50.5H23.5C26 46.5 29 44.5 33 44.5"
                stroke="#FFFFFF"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M31.5 12L47.5 50.5C45 51.5 42.5 50.5 41 47.5L29 19"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M35.5 44.5C23 41 13.5 40.5 13.5 33.5C13.5 27.5 21 26.5 29 34C36.5 41 48 41.5 50.5 33C52.5 26 46 21 38 27"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M50.5 10L51.6 13L54.5 14L51.6 15L50.5 18L49.4 15L46.5 14L49.4 13L50.5 10Z"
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
            Fashion, Global Imports, Beauty &amp; Everyday Luxury.
          </div>
          <div
            style={{
              fontSize: "24px",
              color: "#334155",
              maxWidth: "820px",
            }}
          >
            Retail &amp; Wholesale • NGN Default + USD, LYD, GBP &amp; Global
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
