export interface VideoNode {
  id: string;
  title: string;
  source: VideoSource;
  decisionPoints: DecisionPoint[];
}

export interface VideoSource {
  type: "local" | "youtube" | "coming-soon";
  url: string;
  startTime?: number;
}

export interface DecisionPoint {
  pauseAtSeconds: number;
  question: string;
  options: DecisionOption[];
}

export interface DecisionOption {
  label: string;
  description?: string;
  nextNodeId: string;
}

export interface VideoTree {
  startNodeId: string;
  nodes: Record<string, VideoNode>;
}
