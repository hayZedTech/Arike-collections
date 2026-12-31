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
    ),
    { ...size }
  );
}
