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
            "linear-gradient(135deg, #0369A1 0%, #0284C7 52%, #0EA5E9 100%)",
          borderRadius: "42px",
        }}
      >
        <svg
          width="136"
          height="136"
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
    ),
    { ...size }
  );
}
