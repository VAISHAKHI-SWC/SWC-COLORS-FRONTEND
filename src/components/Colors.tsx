import useFetch from "use-http";
import { useEffect, useState } from "react";
import { API } from "../utils/constant";

const Colors = () => {
  const {
    get: getColors,
    post: postColors,
    loading,
  } = useFetch(`${API}/colors`);
  const [key, setKey] = useState(Math.random());

  const [families, setFamilies] = useState<any>({});
  const [picked, setPicked] = useState("ff0000");

  const [, setImageFile] = useState<any>(null);
  const [imagePreview, setImagePreview] = useState<string>("");

  /* Gradient generator states */
  const [grad1, setGrad1] = useState("ff0000");
  const [grad2, setGrad2] = useState("0000ff");
  const [savedGradients, setSavedGradients] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
    setKey(Math.random());
  }, []);

  /* ---------------------------------------------------------
     SHADE GENERATOR
  --------------------------------------------------------- */
  const adjust = (hex: string, percent: number) => {
    const num = parseInt(hex, 16);
    const amt = Math.round(2.55 * percent);
    const r = (num >> 16) + amt;
    const g = ((num >> 8) & 0x00ff) + amt;
    const b = (num & 0x0000ff) + amt;

    return (
      0x1000000 +
      (r < 255 ? (r < 1 ? 0 : r) : 255) * 0x10000 +
      (g < 255 ? (g < 1 ? 0 : g) : 255) * 0x100 +
      (b < 255 ? (b < 1 ? 0 : b) : 255)
    )
      .toString(16)
      .slice(1);
  };

  const mixColors = (hex1: string, hex2: string) => {
    const r1 = parseInt(hex1.substring(0, 2), 16);
    const g1 = parseInt(hex1.substring(2, 4), 16);
    const b1 = parseInt(hex1.substring(4, 6), 16);

    const r2 = parseInt(hex2.substring(0, 2), 16);
    const g2 = parseInt(hex2.substring(2, 4), 16);
    const b2 = parseInt(hex2.substring(4, 6), 16);

    const r = Math.round((r1 + r2) / 2);
    const g = Math.round((g1 + g2) / 2);
    const b = Math.round((b1 + b2) / 2);

    return ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  /* ---------------------------------------------------------
     COLOR FAMILY GROUPING
  --------------------------------------------------------- */
  const getFamily = (name: string) => {
    name = name.toLowerCase();
    if (name.includes("white")) return "White Variants";
    if (name.includes("black")) return "Black Variants";
    if (name.includes("grey") || name.includes("gray")) return "Grey Variants";
    if (name.includes("red")) return "Red Variants";
    if (name.includes("blue")) return "Blue Variants";
    if (name.includes("green")) return "Green Variants";
    if (name.includes("yellow") || name.includes("gold"))
      return "Yellow/Gold Variants";
    if (name.includes("purple") || name.includes("violet"))
      return "Purple Variants";
    if (name.includes("brown")) return "Brown Variants";
    if (name.includes("pink")) return "Pink Variants";
    if (name.includes("orange")) return "Orange Variants";
    return "Other Colors";
  };

  /* ---------------------------------------------------------
     FETCH COLORS
  --------------------------------------------------------- */
  const fetchData = async () => {
    const res = await getColors("/read");
    if (res?.data) {
      const groups: any = {};
      res.data.forEach((item: any) => {
        const family = getFamily(item.name);
        if (!groups[family]) groups[family] = [];
        groups[family].push(item);
      });
      setFamilies(groups);
    }
  };

  const pickedLight = adjust(picked, +30);
  const pickedDark = adjust(picked, -35);

  /* ---------------------------------------------------------
     SAVE COLOR
  --------------------------------------------------------- */
  const handleGenerate = async () => {
    try {
      const payload = {
        name: `Color ${picked}`,
        hex: picked,
        theme: "Custom",
        group: "Generated",
        rgb: {
          r: parseInt(picked.substring(0, 2), 16),
          g: parseInt(picked.substring(2, 4), 16),
          b: parseInt(picked.substring(4, 6), 16),
        },
        isActive: true,
      };
      const res = await postColors("/create", payload);
      alert(res?.message || "Color Created Successfully!");

      fetchData();
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
  };

  /* ---------------------------------------------------------
     SAVE GRADIENT
  --------------------------------------------------------- */
  const saveGradient = async () => {
    try {
      const mixedHex = mixColors(grad1, grad2);

      const payload = {
        grad1,
        grad2,
        mixedHex,
      };

      const res = await postColors("/create-gradient", payload);

      alert(res?.message || "Gradient Saved Successfully!");

      setSavedGradients((prev) => [...prev, { grad1, grad2, mixedHex }]);
    } catch (err) {
      console.log(err);
      alert("Something went wrong");
    }
  };

  /* ---------------------------------------------------------
     IMAGE UPLOAD HANDLER
  --------------------------------------------------------- */
  const handleImage = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  /* ---------------------------------------------------------
     UI
  --------------------------------------------------------- */
  return (
    <div className="container-fluid" style={{ marginTop: "120px" }} key={key}>
      <div className="row">
        {/* LEFT SECTION */}
        <div className="col-lg-3 col-md-4 col-sm-12 mb-4">
          {/* COLOR GENERATOR */}
          <div className="p-3 border rounded shadow-sm bg-white">
            <h6 className="mb-3">🎨 Color Generator</h6>
            <input
              type="color"
              value={`#${picked}`}
              onChange={(e) => setPicked(e.target.value.replace("#", ""))}
              style={{
                width: "100%",
                height: "60px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            />

            {/* IMAGE UPLOAD */}
            <div className="mt-4">
              <label style={{ fontWeight: 600 }}>Upload Image:</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="form-control mt-2"
              />
            </div>

            {/* IMAGE + COLOR OVERLAY */}
            {imagePreview && (
              <div className="mt-3 position-relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  style={{ width: "100%", borderRadius: "10px" }}
                />
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    borderRadius: "10px",
                    backgroundColor: `#${picked}`,
                    opacity: 0.35,
                    mixBlendMode: "multiply",
                  }}
                ></div>
              </div>
            )}

            {/* Shades */}
            <div className="mt-3">
              <div
                style={{
                  backgroundColor: `#${pickedLight}`,
                  padding: "12px",
                  borderRadius: "6px",
                  border: "1px solid #eee",
                  textAlign: "center",
                  marginBottom: "8px",
                }}
              >
                Light – #{pickedLight}
              </div>
              <div
                style={{
                  backgroundColor: `#${picked}`,
                  padding: "12px",
                  borderRadius: "6px",
                  border: "1px solid #eee",
                  color: "#fff",
                  textAlign: "center",
                  marginBottom: "8px",
                }}
              >
                Base – #{picked}
              </div>
              <div
                style={{
                  backgroundColor: `#${pickedDark}`,
                  padding: "12px",
                  borderRadius: "6px",
                  border: "1px solid #eee",
                  color: "#fff",
                  textAlign: "center",
                }}
              >
                Dark – #{pickedDark}
              </div>

              <button
                className="mt-3"
                style={{
                  width: "100%",
                  background: "linear-gradient(135deg, #4b6cb7, #182848)",
                  padding: "12px 28px",
                  borderRadius: "50px",
                  border: "none",
                  color: "#fff",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                onClick={handleGenerate}
              >
                ⚡ Generate
              </button>
            </div>
          </div>

          <hr />

          {/* GRADIENT GENERATOR */}
          <div className="p-3 border rounded shadow-sm bg-white mt-4">
            <h6 className="mb-3">🌈 Gradient Generator</h6>
            <div className="d-flex justify-content-between gap-2">
              <div style={{ width: "50%" }}>
                <label style={{ fontWeight: 600 }}>Pick Color</label>
                <input
                  type="color"
                  value={`#${grad1}`}
                  onChange={(e) => setGrad1(e.target.value.replace("#", ""))}
                  style={{
                    width: "100%",
                    height: "50px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                />
              </div>
              <div style={{ width: "50%" }}>
                <label style={{ fontWeight: 600 }}>Pick Color</label>
                <input
                  type="color"
                  value={`#${grad2}`}
                  onChange={(e) => setGrad2(e.target.value.replace("#", ""))}
                  style={{
                    width: "100%",
                    height: "50px",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                />
              </div>
            </div>

            {/* Gradient Preview */}
            <div
              className="mt-3"
              style={{
                height: "120px",
                borderRadius: "10px",
                border: "1px solid #eee",
                background: `linear-gradient(135deg, #${grad1}, #${grad2})`,
              }}
            ></div>

            <div className="mt-2 text-center" style={{ fontWeight: 600 }}>
              #{grad1} → #{grad2}
            </div>

            <button
              className="mt-3"
              style={{
                width: "100%",
                background: "linear-gradient(135deg, #4b6cb7, #182848)",
                padding: "12px 28px",
                borderRadius: "50px",
                border: "none",
                color: "#fff",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
              onClick={saveGradient}
            >
              🌈 Save Gradient
            </button>
          </div>
        </div>

        {/* RIGHT SECTION — Colors */}
        <div className="col-lg-9 col-md-8 col-sm-12">
          {loading && <p className="text-center">Loading...</p>}

          {Object.keys(families).map((family) => (
            <div key={family} className="mb-5">
              <h6 className="mb-3">{family}</h6>
              <hr />
              <div className="d-flex flex-wrap gap-3">
                {families[family].map((item: any) => {
                  const base = item.hex;
                  const light = adjust(base, +30);
                  const dark = adjust(base, -35);

                  return (
                    <div
                      key={item._id}
                      style={{
                        width: "130px",
                        border: "1px solid #eee",
                        borderRadius: "8px",
                        overflow: "hidden",
                        background: "#fff",
                      }}
                    >
                      <div
                        style={{
                          backgroundColor: `#${light}`,
                          padding: "12px 0",
                          textAlign: "center",
                          fontSize: "11px",
                          fontWeight: 600,
                        }}
                      >
                        Light <br /> #{light}
                      </div>
                      <div
                        style={{
                          backgroundColor: `#${base}`,
                          padding: "12px 0",
                          textAlign: "center",
                          color: "#fff",
                          fontSize: "11px",
                          fontWeight: 600,
                        }}
                      >
                        Base <br /> #{base}
                      </div>
                      <div
                        style={{
                          backgroundColor: `#${dark}`,
                          padding: "12px 0",
                          textAlign: "center",
                          color: "#fff",
                          fontSize: "11px",
                          fontWeight: 600,
                        }}
                      >
                        Dark <br /> #{dark}
                      </div>
                      <div
                        className="text-center py-2"
                        style={{ fontWeight: 600, fontSize: "12px" }}
                      >
                        {item.name}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* DISPLAY SAVED GRADIENTS */}
          {savedGradients.map((g, i) => (
            <div
              key={i}
              style={{
                width: "200px",
                border: "1px solid #eee",
                borderRadius: "10px",
                padding: "8px",
              }}
            >
              <div
                style={{
                  height: "110px",
                  borderRadius: "8px",
                  background: `linear-gradient(135deg, #${g.gradientColors[0]}, #${g.gradientColors[1]})`,
                  border: "1px solid #ccc",
                }}
              ></div>
              <div className="mt-2 text-center" style={{ fontWeight: 600 }}>
                Gradient: #{g.gradientColors[0]} → #{g.gradientColors[1]} |
                Generated Color: #{g.hex}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Colors;
