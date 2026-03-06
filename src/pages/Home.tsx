import { useEffect, useMemo, useState } from "react";
import "../CSS/style.css";
import useFetch from "use-http";
import { API } from "../utils/constant";
import { useSWCColorsStore } from "../zustand/store";

/* ======================== Types ======================== */
type RGB = { r: number; g: number; b: number };
type HSL = { h: number; s: number; l: number };
type DefaultColor = { name: string; base: string };
type RowColor = { hex: string };
type NumericShade = {
  level: number;
  hex: string;
};

/* ======================== Color utilities ======================== */
function hexToRgb(hex: string): RGB | null {
  const normalized = hex.replace("#", "").trim();
  if (!normalized) return null;
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (v: number) =>
    Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function ColorBox({
  shade,
  count,
  onCopy,
}: {
  shade: NumericShade;
  count: number;
  onCopy: (hex: string) => void;
}) {
  const textColor = getReadableTextColor(shade.hex);

  return (
    <div
      className="color-box"
      style={{
        background: shade.hex,
        color: textColor,
        cursor: "pointer",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "4px",
        borderRadius: "6px",
        minHeight: "64px",
        minWidth: "50px",
        overflow: "hidden", // needed for butterflies inside box
      }}
      title={`Click to copy ${shade.hex}`}
      onClick={() => onCopy(shade.hex)}
    >
      <span
        style={{
          fontSize: "0.7rem",
          fontWeight: "bold",
        }}
      >
        {shade.level}
      </span>

      <span
        style={{
          fontSize: "0.75rem",
          fontWeight: "bold",
        }}
      >
        {count ?? 0}
      </span>

      {/* Butterflies */}
      <span className="butterfly">🦋</span>
      <span className="butterfly">🦋</span>
      <span className="butterfly">🦋</span>
    </div>
  );
}

// function generateNumericShades(baseHex: string): NumericShade[] {
//   const rgb = hexToRgb(baseHex);
//   if (!rgb) return [];

//   const baseHsl = rgbToHsl(rgb);

//   // Fixed lightness mapping (Tailwind-style)
//   const lightness: Record<number, number> = {
//     100: 95,
//     200: 85,
//     300: 75,
//     400: 65,
//     500: baseHsl.l,
//     600: 45,
//     700: 35,
//     800: 25,
//     900: 15,
//   };

//   return SHADE_LEVELS.map((level) => ({
//     level,
//     hex: hslToHex({
//       h: baseHsl.h,
//       s: baseHsl.s,
//       l: lightness[level],
//     }),
//   }));
// }

function generateNumericShades(
  baseHex: string,
  count: number,
  minL: number,
  maxL: number
): NumericShade[] {
  const rgb = hexToRgb(baseHex);
  if (!rgb) return [];

  const baseHsl = rgbToHsl(rgb);

  // Generate shade levels as multiples of 100 for count number of shades
  const shadeLevels = Array.from({ length: count }, (_, i) => (i + 1) * 100);

  return shadeLevels.map((level, index) => {
    // Calculate lightness value based on position, linearly between minL and maxL
    const lightness = maxL - ((maxL - minL) / (count - 1)) * index;

    return {
      level,
      hex: hslToHex({
        h: baseHsl.h,
        s: baseHsl.s,
        l: lightness,
      }),
    };
  });
}

function rgbToHsl({ r, g, b }: RGB): HSL {
  const R = r / 255,
    G = g / 255,
    B = b / 255;
  const max = Math.max(R, G, B),
    min = Math.min(R, G, B);
  let h = 0,
    s = 0;
  const l = (max + min) / 2;
  const d = max - min;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case R:
        h = ((G - B) / d) % 6;
        break;
      case G:
        h = (B - R) / d + 2;
        break;
      case B:
        h = (R - G) / d + 4;
        break;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }: HSL): RGB {
  const S = s / 100,
    L = l / 100;
  const C = (1 - Math.abs(2 * L - 1)) * S;
  const X = C * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = L - C / 2;
  let R1 = 0,
    G1 = 0,
    B1 = 0;
  if (0 <= h && h < 60) [R1, G1, B1] = [C, X, 0];
  else if (60 <= h && h < 115) [R1, G1, B1] = [X, C, 0];
  else if (115 <= h && h < 180) [R1, G1, B1] = [0, C, X];
  else if (180 <= h && h < 240) [R1, G1, B1] = [0, X, C];
  else if (240 <= h && h < 300) [R1, G1, B1] = [X, 0, C];
  else [R1, G1, B1] = [C, 0, X];
  return {
    r: Math.round((R1 + m) * 255),
    g: Math.round((G1 + m) * 255),
    b: Math.round((B1 + m) * 255),
  };
}

function hslToHex(hsl: HSL): string {
  return rgbToHex(hslToRgb(hsl));
}

function normalizeHex(str: string): string | null {
  const s = (str || "").trim();
  if (!s) return null;
  const m = s.match(/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i);
  return m ? (s.startsWith("#") ? s : "#" + s) : null;
}

// function copyToClipboard(text: string) {
//   navigator.clipboard.writeText(text).then(() => {
//     alert(`Copied: ${text}`);
//   });
// }

function getReadableTextColor(bgColor: string): string {
  const hex = bgColor.replace("#", "");

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  // Perceived brightness formula
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;

  return brightness > 160 ? "#111827" : "#ffffff"; // dark text for light bg
}

function showToast(message: string, bgColor: string, duration = 1500) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.style.backgroundColor = bgColor;
  toast.style.color = getReadableTextColor(bgColor);

  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, duration);
}

/* ======================== Defaults ======================== */
const DEFAULTS: DefaultColor[] = [
  { name: "Sky", base: "#0ea5e9" },
  { name: "Blue", base: "#3b82f6" },
  { name: "Indigo", base: "#6366f1" },
  { name: "Purple", base: "#a855f7" },
  { name: "Violet", base: "#8b5cf6" },
  { name: "Fuchsia", base: "#d946ef" },
  { name: "Rose", base: "#f43f5e" },
  { name: "Red", base: "#ef4444" },
  { name: "Orange", base: "#f97316" },
  { name: "Amber", base: "#f59e0b" },
  { name: "Yellow", base: "#eab308" },
  { name: "Lime", base: "#84cc16" },
  { name: "Green", base: "#22c55e" },
  { name: "Emerald", base: "#10b981" },
  { name: "Teal", base: "#14b8a6" },
  { name: "Cyan", base: "#22d3ee" },
  { name: "Slate", base: "#64748b" },
  { name: "Gray", base: "#9ca3af" },
];

/* ======================== Components ======================== */
function LeftPanel({
  theme,
  setTheme,
  hex,
  setHex,
  count,
  setCount,
  minL,
  setMinL,
  maxL,
  setMaxL,
  // satAdjust,
  // setSatAdjust,
  onGenerate,
  // onClearRow,
  onReset,
  hslLabel,
}: {
  theme: string;
  setTheme: (t: string) => void;
  hex: string;
  setHex: (h: string) => void;
  count: number;
  setCount: (n: number) => void;
  minL: number;
  setMinL: (n: number) => void;
  maxL: number;
  setMaxL: (n: number) => void;
  satAdjust: number;
  setSatAdjust: (n: number) => void;
  onGenerate: () => void;
  onClearRow: () => void;
  onReset: () => void;
  hslLabel: string;
}) {
  return (
    <aside className="panel" aria-label="Controls">
      <h6>Theme, Color & Options</h6>
      <p className="foot">
        Choose theme, pick a base color, set options, then click <b>Generate</b>
        .
      </p>

      <div className="field">
        <label htmlFor="themeSelect">Theme</label>
        <select
          id="themeSelect"
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
        >
          <option value="dark">Dark</option>
          <option value="light">Light</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="colorPicker">Base color</label>
        <input
          id="colorPicker"
          type="color"
          value={hex}
          onChange={(e) => setHex(e.target.value)}
        />
      </div>

      <div className="field">
        <label htmlFor="hexInput">Hex value</label>
        <input
          id="hexInput"
          type="text"
          value={hex}
          placeholder="#RRGGBB"
          onChange={(e) => {
            const nx = normalizeHex(e.target.value);
            setHex(nx ?? e.target.value);
          }}
        />
        <div className="row">
          <span className="pill">{hslLabel}</span>
        </div>
      </div>

      <div className="field">
        <label htmlFor="countInput">Number of shades (rows)</label>
        <input
          id="countInput"
          type="number"
          min={5}
          max={101}
          value={count}
          onChange={(e) => setCount(parseInt(e.target.value || "15", 10))}
        />
        <input
          id="countRange"
          type="range"
          min={5}
          max={101}
          value={count}
          onChange={(e) => setCount(parseInt(e.target.value || "15", 10))}
        />
      </div>

      <div className="field">
        <label>Lightness range (%)</label>
        <div className="row">
          <input
            type="number"
            min={0}
            max={100}
            value={minL}
            onChange={(e) => setMinL(parseInt(e.target.value || "6", 10))}
          />
          <input
            type="number"
            min={0}
            max={100}
            value={maxL}
            onChange={(e) => setMaxL(parseInt(e.target.value || "96", 10))}
          />
        </div>
      </div>

      {/* <div className="field">
        <label htmlFor="satAdjust">Saturation taper (0–1)</label>
        <input
          id="satAdjust"
          type="number"
          step={0.05}
          min={0}
          max={1}
          value={satAdjust}
          onChange={(e) => setSatAdjust(parseFloat(e.target.value || "0.85"))}
        />
      </div> */}

      <div className="actions">
        <button className="btn primary" onClick={onGenerate}>
          Generate shades (add to row)
        </button>
        {/* <button className="btn" onClick={onClearRow}>
          Clear row
        </button> */}
        <button className="btn" onClick={onReset}>
          Reset to defaults
        </button>
      </div>

      {/* <p className="hint">
        Default view (right): header = base color only; rows = shades.
      </p> */}
    </aside>
  );
}

/* ---------- Default table ---------- */
function DefaultTable({
  defaults,
  colorCounts,
  onCopy,
  count,
  minL,
  maxL,
}: {
  defaults: DefaultColor[];
  colorCounts: Record<string, number>;
  onCopy: (hex: string) => void;
  count: number;
  minL: number;
  maxL: number;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: "16px",
      }}
    >
      {defaults.map((color) => {
        const shades = generateNumericShades(color.base, count, minL, maxL);
        const textColor = getReadableTextColor(color.base);

        return (
          <div key={color.base}>
            <div
              style={{
                marginBottom: "8px",
                textAlign: "center",
                fontWeight: "bold",
                backgroundColor: color.base,
                color: textColor,
                padding: "8px 0",
                borderRadius: "6px",
                boxShadow: `0 0 8px ${color.base}88`, // subtle glow
              }}
              title={`Base color: ${color.base}`}
            >
              {color.name} ({color.base})
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))",
                gap: "8px",
              }}
            >
              {shades.map((s) => (
                <ColorBox
                  key={`${color.base}-${s.level}`}
                  shade={s}
                  count={colorCounts[s.hex.toLowerCase()] ?? 0}
                  onCopy={onCopy}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Generated row ---------- */
function GeneratedRow({
  colors,
  colorCounts,
  onCopy,
  onRemove,
  count,
  minL,
  maxL,
}: {
  colors: RowColor[];
  colorCounts: Record<string, number>;
  onCopy: (hex: string) => void;
  onRemove: (hex: string) => void;
  count: number;
  minL: number;
  maxL: number;
}) {
  if (!colors.length)
    return <p>No colors generated. Click "Generate shades" to start.</p>;

  return (
    <div
      className="generated-row"
      style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}
    >
      {colors.map(({ hex }) => {
        const shades = generateNumericShades(hex, count, minL, maxL);

        return (
          <div key={hex} style={{ flex: "1 1 120px" }}>
            {/* Column header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "6px" }}
              >
                <div
                  style={{
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    background: hex,
                  }}
                />
                <span>{hex}</span>
              </div>
              <button
                style={{
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  border: "none",
                  background: "transparent",
                  color: "#ff4d4f",
                }}
                onClick={() => onRemove(hex)}
              >
                Remove
              </button>
            </div>

            {/* Shades grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))",
                gap: "8px",
              }}
            >
              {shades.map((s) => (
                <ColorBox
                  key={`${hex}-${s.level}`}
                  shade={s}
                  count={colorCounts[s.hex.toLowerCase()] ?? 0}
                  onCopy={onCopy}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ======================== App ======================== */
export default function Home() {
  const [theme, setTheme] = useState<string>("light");
  const [hex, setHex] = useState<string>("#f49d0c");
  const [count, setCount] = useState<number>(15);
  const [minL, setMinL] = useState<number>(6);
  const [maxL, setMaxL] = useState<number>(96);
  const [satAdjust, setSatAdjust] = useState<number>(0.85);
  const [colorCounts, setColorCounts] = useState<Record<string, number>>({});
  const { setLoading } = useSWCColorsStore((state) => state);

  const [hasGenerated, setHasGenerated] = useState<boolean>(false);
  const [rowColors, setRowColors] = useState<RowColor[]>([]);

  const { post: postColors } = useFetch(`${API}/colors`);
  const { post: postColorCount, get: getColorCount } = useFetch(
    `${API}/colors`
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // useEffect(() => {
  //   (async () => {
  //     const res = await getColorCount("/colorCount");
  //     const map: Record<string, number> = {};

  //     res?.data?.forEach((c: any) => {
  //       map[c.hex.toLowerCase()] = c.clickCount || 0;
  //     });

  //     setColorCounts(map);
  //   })();
  // }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await getColorCount("/colorCount");
        const map: Record<string, number> = {};

        if (res?.data && Array.isArray(res.data)) {
          res.data.forEach((c: any) => {
            if (c.hex) map[c.hex.toLowerCase()] = c.clickCount || 0;
          });
        }

        setColorCounts(map);
      } catch (err) {
        console.error(err);
      }
    })();
  }, []);

  // const copyToClipboard = async (color: string) => {
  //   await navigator.clipboard.writeText(color);

  //   try {
  //     setLoading({ isLoading: true });
  //     const res = await postColorCount("/colorCount", { hex: color });
  //     const count = res?.data?.clickCount ?? 0;

  //     // store count per color
  //     setColorCounts((prev) => ({
  //       ...prev,
  //       [color.toLowerCase()]: count,
  //     }));

  //     showToast(`Copied ${color}`, color);
  //   } catch (err) {
  //     showToast(`Copied ${color}`, color);
  //   } finally {
  //     setLoading({ isLoading: false });
  //   }
  // };

  const copyToClipboard = async (color: string) => {
    await navigator.clipboard.writeText(color);

    setColorCounts((prev) => ({
      ...prev,
      [color.toLowerCase()]: (prev[color.toLowerCase()] ?? 0) + 1,
    }));

    try {
      setLoading({ isLoading: true });
      await postColorCount("/colorCount", { hex: color });
      showToast(`Copied ${color}`, color);
    } catch (err) {
      showToast(`Copied ${color}`, color);
    } finally {
      setLoading({ isLoading: false });

      setTimeout(() => {
        window.location.reload();
      }, 100);
    }
  };

  const hslLabel = useMemo<string>(() => {
    const nx = normalizeHex(hex) || hex;
    const rgb = hexToRgb(nx);
    if (!rgb) return "HSL: –";
    const hsl = rgbToHsl(rgb);
    return `HSL: ${Math.round(hsl.h)}°, ${Math.round(hsl.s)}%, ${Math.round(
      hsl.l
    )}%`;
  }, [hex]);

  const onGenerate = async () => {
    const nx = normalizeHex(hex) || hex;
    if (!hexToRgb(nx)) return;

    const exists = rowColors.some(
      (c) => c.hex.toLowerCase() === nx.toLowerCase()
    );

    if (!exists) {
      setRowColors((prev) => [...prev, { hex: nx }]);
    }

    setHasGenerated(true);

    try {
      await postColors("/create", { hex: nx });
    } catch (err) {}
  };

  const onClearRow = () => {
    setRowColors([]);
    setHasGenerated(true);
  };

  const onReset = () => {
    setHasGenerated(false);
    setTheme("light");
    setHex("#f49d0c");
    setCount(15);
    setMinL(6);
    setMaxL(96);
    setSatAdjust(0.85);
    setRowColors([]);
  };

  const onRemove = (hx: string) => {
    setRowColors((prev) =>
      prev.filter((c) => c.hex.toLowerCase() !== hx.toLowerCase())
    );
  };

  return (
    <div className="container-fluid">
      <div className="layout">
        <LeftPanel
          theme={theme}
          setTheme={setTheme}
          hex={hex}
          setHex={setHex}
          count={count}
          setCount={setCount}
          minL={minL}
          setMinL={setMinL}
          maxL={maxL}
          setMaxL={setMaxL}
          satAdjust={satAdjust}
          setSatAdjust={setSatAdjust}
          onGenerate={onGenerate}
          onClearRow={onClearRow}
          onReset={onReset}
          hslLabel={hslLabel}
        />

        <main className="panel" aria-live="polite" aria-label="Shades">
          <div className="header-row">
            <div className="title" id="rightTitle">
              {hasGenerated
                ? "Generated Shades Row"
                : "Default Palettes (Table)"}
            </div>
            {/* <div className="right-tools">
              <span className="pill" id="rightInfo">
                {hasGenerated
                  ? `${rowColors.length} color${
                      rowColors.length === 1 ? "" : "s"
                    }`
                  : "Header = base color • Rows = generated shades"}
              </span>
            </div> */}
            <div className="right-tools">
              <div id="toast"></div>
            </div>
          </div>

          <div className="hr" />

          <div id="rightContainer">
            {colorCounts ? (
              hasGenerated ? (
                <GeneratedRow
                  colors={rowColors}
                  onRemove={onRemove}
                  onCopy={copyToClipboard}
                  colorCounts={colorCounts}
                  count={count}
                  minL={minL}
                  maxL={maxL}
                />
              ) : (
                <DefaultTable
                  defaults={DEFAULTS}
                  onCopy={copyToClipboard}
                  colorCounts={colorCounts}
                  count={count}
                  minL={minL}
                  maxL={maxL}
                />
              )
            ) : (
              <p>Loading counts...</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
