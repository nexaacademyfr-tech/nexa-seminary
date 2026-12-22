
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
          background: "#075B48",
          borderRadius: "36px",
          position: "relative",
        }}
      >
        <div
          style={{
            width: "82%",
            height: "82%",
            background: "#F4F0E5",
            borderRadius: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          <span
            style={{
              color: "#263D35",
              fontSize: 105,
              fontWeight: 800,
            }}
          >
            N
          </span>

          <div
            style={{
              position: "absolute",
              bottom: 32,
              width: 65,
              height: 5,
              background: "#BD8055",
              borderRadius: 10,
            }}
          />

          <span
            style={{
              position: "absolute",
              bottom: 12,
              color: "#075B48",
              fontSize: 10,
              fontWeight: 800,
            }}
          >
            NEXA SEMINARY
          </span>
        </div>
      </div>
    ),
    size
  );
}
