import { useState } from "react";
import type { DecisionPoint } from "../types";

interface Props {
  decision: DecisionPoint;
  onSelect: (nextNodeId: string) => void;
}

export function DecisionOverlay({ decision, onSelect }: Props) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <>
      {/* Full-screen darkened backdrop */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9998,
          backgroundColor: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(6px)",
        }}
      />

      {/* Popup card centered over everything */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}
      >
        <div className="decision-popup">
          <div className="decision-pulse-ring" />

          <div style={{ marginBottom: "0.5rem", display: "flex", justifyContent: "center" }}>
            <span
              style={{
                display: "inline-block",
                borderRadius: "9999px",
                backgroundColor: "rgba(135,91,209,0.2)",
                padding: "0.25rem 1rem",
                fontSize: "0.7rem",
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#99CCC3",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              Decision Point
            </span>
          </div>

          <h2
            style={{
              marginBottom: "2rem",
              textAlign: "center",
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "#EFF6FE",
              fontFamily: "'Lato', sans-serif",
            }}
          >
            {decision.question}
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {decision.options.map((option, i) => (
              <button
                key={option.nextNodeId}
                className={`decision-option ${hoveredIndex === i ? "hovered" : ""}`}
                onClick={() => onSelect(option.nextNodeId)}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  animationDelay: `${i * 0.12}s`,
                  fontFamily: "'Inter', sans-serif",
                }}
              >
                <span className="option-index">{String.fromCharCode(65 + i)}</span>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.15rem", textAlign: "left" }}>
                  <span style={{ fontSize: "1rem", fontWeight: 500, color: "#EFF6FE" }}>{option.label}</span>
                  {option.description && (
                    <span style={{ fontSize: "0.85rem", color: "rgba(223,237,221,0.5)" }}>{option.description}</span>
                  )}
                </div>
                <span className="option-arrow">→</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
