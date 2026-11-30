import { ImageResponse } from "next/og";
import { createElement } from "react";
import { IconMark } from "./mark";

// The share card itself is a static file, src/app/opengraph-image.png, drawn by
// `just social-card` from the logo in public/logo-png. Only the icon is drawn here.

/** The home-screen icon. iOS rounds the corners itself, so the plate is square. */
export function appIcon(size: number): ImageResponse {
  return new ImageResponse(createElement(IconMark, { size }), { width: size, height: size });
}
