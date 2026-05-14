export function Footer() {
  return (
    <footer
      style={{
        borderTop: "1px solid rgba(255,255,255,0.1)",
        backgroundColor: "rgba(10,10,26,0.8)",
        backdropFilter: "blur(16px)",
      }}
    >
      <div
        style={{
          maxWidth: "80rem",
          margin: "0 auto",
          display: "flex",
          height: "3.5rem",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 1.5rem",
        }}
      >
        <span
          style={{
            fontSize: "0.875rem",
            color: "rgba(223,237,221,0.4)",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          &copy; {new Date().getFullYear()} OneEdge. All rights reserved.
        </span>
        <span
          style={{
            fontSize: "0.875rem",
            color: "rgba(223,237,221,0.4)",
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Powered by OneEdge
        </span>
      </div>
    </footer>
  );
}
