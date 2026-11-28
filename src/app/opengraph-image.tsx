import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Keystone — Rental homes across India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function SocialImage() {
  const css = await readFile(join(process.cwd(), "src/app/globals.css"), "utf8");
  const token = (key: string) => {
    const value = css.match(new RegExp(`--ks-${key}:\\s*([^;]+);`))?.[1];
    if (!value) throw new Error("Missing social image color token.");
    return value;
  };
  return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", background: token("canvas"), color: token("ink"), padding: 96 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 96, fontWeight: 700 }}>
      <svg width="88" height="88" viewBox="0 0 64 64"><path d="M8 10h48L47 54H17z" fill={token("accent")} /><path d="M26 22v20m0-9 12-11M30 31l10 11" fill="none" stroke={token("ink")} strokeWidth="3.5" strokeLinecap="round" /></svg>Keystone
    </div><div style={{ fontSize: 34, marginTop: 20 }}>Discover rental homes across India</div>
  </div>, size);
}
