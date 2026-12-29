import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #093258 0%, #0F4C81 55%, #1D4ED8 100%)",
          borderRadius: "42px",
        }}
      >
        <svg
          width="124"
          height="124"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M32 9L54 31.5L32 55L10 31.5L32 9Z"
            stroke="rgba(186,230,253,0.4)"
            strokeWidth="2"
          />
          <path
            d="M19 44L28 20L37 44"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22.2 36.5H33.8"
            stroke="#FFFFFF"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M46.5 25.5C44.4 22.8 40.6 23.2 39.1 26.8C37.6 30.6 37.9 36.2 39.9 39.6C41.8 42.6 45.2 42.5 47.4 39.8"
            stroke="#7DD3FC"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
