import { Clock } from "lucide-react";

interface Props {
  title: string;
}

export function ComingSoon({ title }: Props) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0a0a1a, #1a0a2e, #0a0a1a)",
      }}
    >
      <div style={{ textAlign: "center" }}>
        <Clock
          style={{
            margin: "0 auto 1rem",
            width: "4rem",
            height: "4rem",
            color: "#875BD1",
            opacity: 0.6,
          }}
        />
        <h3
          style={{
            marginBottom: "0.5rem",
            fontSize: "1.5rem",
            fontWeight: 700,
            color: "#EFF6FE",
            fontFamily: "'Lato', sans-serif",
          }}
        >
          {title}
        </h3>
        <p
          style={{
            color: "rgba(223,237,221,0.6)",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          This video is coming soon
        </p>
      </div>
    </div>
  );
}
