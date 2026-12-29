import { ImageResponse } from "next/og";
import { resolveProducts } from "@/lib/pricing";
import { getSiteConfig } from "@/lib/site-config";

// Prerendered as a static PNG at build time.
export const dynamic = "force-static";
export const alt = "Custom NFC smart cards for India";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Dynamic social preview image built from the live brand settings and prices. */
export default async function OpenGraphImage() {
  const config = await getSiteConfig();
  const product = resolveProducts(config.pricing).business;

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
          background: "#F6F6F6",
          color: "#111111",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 48, height: 48, borderRadius: 999, background: "#2A9DF4" }} />
            <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>{config.name}</div>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              border: "1px solid #DADADA",
              borderRadius: 999,
              background: "#FFFFFF",
              fontSize: 18,
              letterSpacing: 2,
              color: "#111111",
            }}
          >
            CUSTOM NFC CARDS | INDIA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 1000 }}>
          <div style={{ fontSize: 32, color: "#848484", letterSpacing: -0.5 }}>{config.tagline}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 22, fontSize: 92, fontWeight: 800, lineHeight: 0.98, letterSpacing: -5 }}>
            <span>Tap once.</span>
            <span style={{ color: "#2A9DF4" }}>Share everything.</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", gap: 14 }}>
            {[
              `From INR ${product.price.toLocaleString("en-IN")}`,
              "Free pan-India shipping",
              "12-month chip warranty",
            ].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  padding: "12px 22px",
                  borderRadius: 999,
                  background: "#FFFFFF",
                  border: "1px solid #DADADA",
                  color: "#111111",
                  fontSize: 22,
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#848484" }}>{config.supportEmail}</div>
        </div>
      </div>
    ),
    size,
  );
}
