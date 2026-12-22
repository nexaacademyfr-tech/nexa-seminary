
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
          background: "#102B5C",
          borderRadius: "36px",
          color: "white",
          fontSize: 110,
          fontWeight: 800,
          position: "relative",
        }}
      >
        N
        <div
          style={{
            position: "absolute",
            bottom: 35,
            width: 85,
            height: 7,
            background: "#D9A441",
            borderRadius: 10,
          }}
        />
      </div>
    ),
    size
  );
}
