import { useState, useCallback, useRef, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import type { VideoTree, DecisionPoint } from "../types";
import { YouTubePlayer } from "./YouTubePlayer";
import { LocalPlayer } from "./LocalPlayer";
import { ComingSoon } from "./ComingSoon";
import { DecisionOverlay } from "./DecisionOverlay";
import { PathBreadcrumb } from "./PathBreadcrumb";

interface Props {
  tree: VideoTree;
  onBack?: () => void;
}

export function BranchingVideoPlayer({ tree, onBack }: Props) {
  const [currentNodeId, setCurrentNodeId] = useState(tree.startNodeId);
  const [activeDecision, setActiveDecision] = useState<DecisionPoint | null>(null);
  const [paused, setPaused] = useState(false);
  const [path, setPath] = useState([
    { id: tree.startNodeId, title: tree.nodes[tree.startNodeId].title },
  ]);
  const [transitioning, setTransitioning] = useState(false);
  const triggeredRef = useRef<Set<string>>(new Set());

  const node = tree.nodes[currentNodeId];

  useEffect(() => {
    if (node?.source.type === "coming-soon" && node.decisionPoints.length > 0) {
      setActiveDecision(node.decisionPoints[0]);
    }
  }, [currentNodeId, node]);

  const handleTimeUpdate = useCallback(
    (time: number) => {
      if (!node || activeDecision) return;

      for (const dp of node.decisionPoints) {
        const key = `${currentNodeId}-${dp.pauseAtSeconds}`;
        if (triggeredRef.current.has(key)) continue;

        if (time >= dp.pauseAtSeconds) {
          triggeredRef.current.add(key);
          setPaused(true);
          setActiveDecision(dp);
          break;
        }
      }
    },
    [node, currentNodeId, activeDecision]
  );

  const handleSelect = useCallback(
    (nextNodeId: string) => {
      setTransitioning(true);

      setTimeout(() => {
        const nextNode = tree.nodes[nextNodeId];
        setActiveDecision(null);
        setPaused(false);
        setCurrentNodeId(nextNodeId);

        const existingIndex = path.findIndex((p) => p.id === nextNodeId);
        if (existingIndex >= 0) {
          setPath(path.slice(0, existingIndex + 1));
        } else {
          setPath([...path, { id: nextNodeId, title: nextNode.title }]);
        }

        triggeredRef.current = new Set();
        setTransitioning(false);
      }, 600);
    },
    [tree.nodes, path]
  );

  const handleGoBack = useCallback(() => {
    if (onBack) {
      onBack();
    }
  }, [onBack]);

  const handleNavigate = useCallback(
    (nodeId: string) => {
      setTransitioning(true);
      setTimeout(() => {
        setActiveDecision(null);
        setPaused(false);
        setCurrentNodeId(nodeId);
        const idx = path.findIndex((p) => p.id === nodeId);
        if (idx >= 0) setPath(path.slice(0, idx + 1));
        triggeredRef.current = new Set();
        setTransitioning(false);
      }, 600);
    },
    [path]
  );

  const handleReady = useCallback(() => {
    setPaused(false);
  }, []);

  if (!node) return <div style={{ color: "#ef4444", textAlign: "center", padding: "2rem" }}>Node not found: {currentNodeId}</div>;

  return (
    <>
      <div className={`player-wrapper ${transitioning ? "transitioning" : ""}`}>
        <div className="player-header">
          <button
            onClick={handleGoBack}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "10px",
              padding: "0.5rem 1rem",
              color: "#EFF6FE",
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              fontSize: "0.85rem",
              transition: "all 0.2s",
              marginBottom: "0.75rem",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(135,91,209,0.2)";
              e.currentTarget.style.borderColor = "rgba(135,91,209,0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.06)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
            }}
          >
            <ArrowLeft style={{ width: "1rem", height: "1rem" }} />
            Back
          </button>
        </div>

        <div className="player-stage">
          {node.source.type === "youtube" ? (
            <YouTubePlayer
              key={currentNodeId}
              videoId={node.source.url}
              paused={paused}
              onTimeUpdate={handleTimeUpdate}
              onReady={handleReady}
            />
          ) : node.source.type === "coming-soon" ? (
            <ComingSoon title={node.title} />
          ) : (
            <LocalPlayer
              key={currentNodeId}
              url={node.source.url}
              startTime={node.source.startTime}
              maxTime={node.decisionPoints.length > 0 ? node.decisionPoints[0].pauseAtSeconds : undefined}
              paused={paused}
              onTimeUpdate={handleTimeUpdate}
              onReady={handleReady}
            />
          )}
        </div>
      </div>

      {activeDecision && (
        <DecisionOverlay decision={activeDecision} onSelect={handleSelect} />
      )}
    </>
  );
}
