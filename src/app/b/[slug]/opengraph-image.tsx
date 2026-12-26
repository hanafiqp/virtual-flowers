import { ImageResponse } from "next/og";
import { db } from "@/lib/db";
import { getBouquet } from "@/lib/bouquet/repo";
import { THEMES } from "@/lib/bouquet/catalog";
import { DICTS } from "@/i18n/dict";

// Preview card for WhatsApp, Telegram, etc. Shows who it's for, not the message,
// so the surprise stays inside the link.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Virtual Flowers";

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = /^[a-z0-9]{10}$/.test(slug) ? await getBouquet(db(), slug).catch(() => null) : null;
  const t = DICTS[b?.locale ?? "en"];
  const theme = b ? THEMES[b.theme] : THEMES.love;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: theme.background,
          fontSize: 64,
          color: "#1e293b",
        }}
      >
        <div style={{ fontSize: 180 }}>💐</div>
        <div style={{ marginTop: 24, fontWeight: 700 }}>{b ? t.aGiftFor(b.recipient) : t.appName}</div>
        <div style={{ marginTop: 16, fontSize: 36, color: "#64748b" }}>
          {b?.sender ? t.from(b.sender) : t.appName}
        </div>
      </div>
    ),
    { ...size, emoji: "twemoji" },
  );
}
