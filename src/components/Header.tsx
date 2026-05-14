import { Play } from "lucide-react";
import NavHeader from "./blocks/nav-header";

interface Props {
  onLogoClick: () => void;
}

export function Header({ onLogoClick }: Props) {
  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        backgroundColor: "rgba(10,10,26,0.7)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
      }}
    >
      <div
        style={{
          maxWidth: "80rem",
          margin: "0 auto",
          display: "flex",
          height: "4rem",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
        }}
      >
        <button
          onClick={onLogoClick}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.625rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            transition: "opacity 0.2s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.8" }}
          onMouseLeave={(e) => { e.currentTarget.style.opacity = "1" }}
        >
          <div
            style={{
              display: "flex",
              width: "2.25rem",
              height: "2.25rem",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "0.5rem",
              background: "linear-gradient(135deg, #875BD1, #46195B)",
            }}
          >
            <Play style={{ width: "1rem", height: "1rem", fill: "white", color: "white" }} />
          </div>
          <span
            style={{
              fontSize: "1.25rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#EFF6FE",
              fontFamily: "'Lato', sans-serif",
            }}
          >
            One<span style={{ color: "#99CCC3" }}>Edge</span>
          </span>
        </button>

        <NavHeader
          onNavigate={(page) => {
            if (page === "home") onLogoClick();
          }}
        />

        <div style={{ width: "120px" }} />
      </div>
    </header>
  );
}
