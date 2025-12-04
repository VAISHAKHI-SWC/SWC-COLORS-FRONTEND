import "../CSS/loader.css";

const Loader = () => {
  return (
    <div className="loader-wrapper">
      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #a18cd1, #fbc2eb)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        S
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #2193b0, #6dd5ed)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        W
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #7F00FF, #E100FF)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        C
      </span>

      <span className="loader-letter">-</span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #00b09b, #96c93d)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        C
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #ff9966, #ff5e62)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        O
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #e96443, #904e95)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        L
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #000046, #1CB5E0)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        O
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #ff758c, #ff7eb3)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        R
      </span>

      <span
        className="loader-letter"
        style={{
          background: "linear-gradient(45deg, #4e54c8, #8f94fb)",
          WebkitBackgroundClip: "text",
          color: "transparent",
        }}
      >
        S
      </span>

      <div className="loader" />
    </div>
  );
};

export default Loader;
