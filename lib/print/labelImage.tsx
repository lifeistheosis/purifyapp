import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";

import type { Label } from "./label";

/**
 * The packing slip as a picture for a 4 by 6 inch thermal label (lib/print/label.ts says what is on
 * it): 812 by 1218 pixels, the label at 203 dots an inch, pure black on white because a thermal head
 * prints no grey. All in DM Sans, the house's face, with Noto Sans behind it for a name in Greek,
 * Cyrillic or another script DM Sans does not draw.
 */

export const LABEL_WIDTH = 812;
export const LABEL_HEIGHT = 1218;

const font = (file: string) => readFileSync(join(process.cwd(), "lib/print/fonts", file));
const FONTS = [
  { name: "DM Sans", data: font("DMSans-Regular.woff"), weight: 400 as const, style: "normal" as const },
  { name: "DM Sans", data: font("DMSans-SemiBold.woff"), weight: 600 as const, style: "normal" as const },
  { name: "Noto Sans", data: font("NotoSans-Regular.woff"), weight: 400 as const, style: "normal" as const },
  { name: "Noto Sans", data: font("NotoSans-SemiBold.woff"), weight: 600 as const, style: "normal" as const },
];

const INK = "#000000";
const rule = (weight: number) => ({ display: "flex", height: weight, background: INK, width: "100%" }) as const;

export function labelImage(label: Label): ImageResponse {
  const [name, ...address] = label.shipTo;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#ffffff",
          color: INK,
          fontFamily: "DM Sans, Noto Sans",
          padding: "52px 52px 44px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: 30, fontWeight: 600 }}>
          <div style={{ display: "flex", letterSpacing: 1 }}>Purify · EIKON</div>
          <div style={{ display: "flex" }}>Order {label.number}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, marginTop: 6 }}>{label.day}</div>

        <div style={{ ...rule(4), marginTop: 28 }} />

        <div style={{ display: "flex", fontSize: 26, marginTop: 26 }}>Ship to</div>
        {name ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
            <div style={{ display: "flex", fontSize: 62, fontWeight: 600, lineHeight: 1.12 }}>{name}</div>
            {address.map((line, i) => (
              <div key={i} style={{ display: "flex", fontSize: 46, lineHeight: 1.22 }}>
                {line}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ display: "flex", fontSize: 40, marginTop: 8 }}>No address on this order.</div>
        )}

        <div style={{ ...rule(4), marginTop: 30 }} />

        <div style={{ display: "flex", fontSize: 26, marginTop: 26 }}>In this parcel</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 8 }}>
          {label.items.map((line, i) => (
            <div key={i} style={{ display: "flex", fontSize: 34, lineHeight: 1.3 }}>
              {line}
            </div>
          ))}
          {label.more ? <div style={{ display: "flex", fontSize: 30, lineHeight: 1.3, fontWeight: 600 }}>{label.more}</div> : null}
        </div>

        <div style={{ display: "flex", flexGrow: 1 }} />

        <div style={rule(2)} />
        <div style={{ display: "flex", fontSize: 24, lineHeight: 1.35, marginTop: 18 }}>{label.thanks}</div>
      </div>
    ),
    { width: LABEL_WIDTH, height: LABEL_HEIGHT, fonts: FONTS },
  );
}
