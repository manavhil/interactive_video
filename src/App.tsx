import { useState } from "react";
import { BranchingVideoPlayer } from "./components/BranchingVideoPlayer";
import DistortHero from "./components/ui/vhs-hero-section";
import type { VideoTree } from "./types";
import videoTreeData from "./data/videoTree.json";

const videoTree = videoTreeData as VideoTree;

export default function App() {
  const [started, setStarted] = useState(false);

  if (!started) {
    return <DistortHero onStart={() => setStarted(true)} />;
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        flexDirection: "column",
        background: "linear-gradient(135deg, #0a0a1a 0%, #1a0a2e 30%, #46195B 60%, #2a1040 80%, #0a0a1a 100%)",
      }}
    >
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1.5rem",
        }}
      >
        <BranchingVideoPlayer tree={videoTree} onBack={() => setStarted(false)} />
      </main>
    </div>
  );
}
