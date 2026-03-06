import { useEffect, useState } from "react";
import useFetch from "use-http";
import { API } from "../utils/constant";

type ColorCounts = Record<string, number>;

function getReadableTextColor(bgColor: string): string {
  const hex = bgColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 160 ? "#111827" : "#fff";
}

function showToast(message: string) {
  const toastId = "color-toast";
  let toast = document.getElementById(toastId);
  if (!toast) {
    toast = document.createElement("div");
    toast.id = toastId;
    toast.style.position = "fixed";
    toast.style.bottom = "24px";
    toast.style.left = "50%";
    toast.style.transform = "translateX(-50%)";
    toast.style.padding = "12px 24px";
    toast.style.backgroundColor = "rgba(0,0,0,0.75)";
    toast.style.color = "#fff";
    toast.style.borderRadius = "6px";
    toast.style.fontSize = "14px";
    toast.style.zIndex = "9999";
    toast.style.transition = "opacity 0.3s ease";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = "1";

  setTimeout(() => {
    if (toast) toast.style.opacity = "0";
  }, 2000);
}

export default function ClickedColorsGrid() {
  const [colorCounts, setColorCounts] = useState<ColorCounts>({});
  const { get } = useFetch(`${API}/colors`);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await get("/colorCount"); // your GET API endpoint
        if (res?.data) {
          const map: ColorCounts = {};
          res.data.forEach((c: any) => {
            if ((c.clickCount ?? 0) > 0) {
              map[c.hex.toLowerCase()] = c.clickCount || 0;
            }
          });
          setColorCounts(map);
        }
      } catch (error) {
        console.error("Failed to fetch color counts:", error);
      }
    };

    fetchCounts();
  }, [get]);

  const entries = Object.entries(colorCounts);

  if (entries.length === 0) {
    return (
      <p style={{ textAlign: "center", marginTop: 24, color: "#6b7280" }}>
        No colors clicked yet
      </p>
    );
  }

  return (
    <div className="container-fluid " style={{ marginTop: 100 }}>
      <h2 style={{ textAlign: "center", marginTop: 24, fontWeight: "300" }}>
        🎨 Clicked Colors
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))",
          gap: 16,
          maxWidth: 720,
          margin: "24px auto",
        }}
      >
        {entries.map(([hex, count]) => (
          <div
            key={hex}
            style={{
              cursor: "pointer",
              userSelect: "none",
              borderRadius: 8,
              // boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              overflow: "hidden",
              backgroundColor: "#fff",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              paddingBottom: 8,
            }}
            onClick={() => {
              navigator.clipboard.writeText(hex);
              showToast(`Copied ${hex}`);
            }}
            title={`Click to copy ${hex}`}
          >
            <div
              style={{
                width: "100%",
                height: 64,
                backgroundColor: hex,
                position: "relative",
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                // boxShadow:
                // "inset 0 0 8px rgba(0,0,0,0.15), inset 0 -5px 15px rgba(0,0,0,0.25)",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: 4,
                  left: 4,
                  fontSize: 11,
                  fontWeight: "700",
                  padding: "2px 6px",
                  borderRadius: 12,
                  backgroundColor: "rgba(0,0,0,0.4)",
                  color: getReadableTextColor(hex),
                  userSelect: "none",
                }}
              >
                {count}
              </span>
            </div>

            <div
              style={{
                marginTop: 6,
                fontSize: 13,
                fontWeight: 600,
                color: "#111827",
                fontFamily: "monospace",
              }}
            >
              {hex}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
