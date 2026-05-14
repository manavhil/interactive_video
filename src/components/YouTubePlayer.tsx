import { useEffect, useRef, useCallback } from "react";
import YouTube from "react-youtube";
import type { YouTubeEvent, YouTubePlayer as YTPlayer } from "react-youtube";

interface Props {
  videoId: string;
  paused: boolean;
  onTimeUpdate: (currentTime: number) => void;
  onReady: () => void;
}

export function YouTubePlayer({ videoId, paused, onTimeUpdate, onReady }: Props) {
  const playerRef = useRef<YTPlayer | null>(null);
  const intervalRef = useRef<number | null>(null);

  const startPolling = useCallback(() => {
    if (intervalRef.current) return;
    intervalRef.current = window.setInterval(() => {
      if (playerRef.current) {
        const time = playerRef.current.getCurrentTime();
        onTimeUpdate(time);
      }
    }, 250);
  }, [onTimeUpdate]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!playerRef.current) return;
    if (paused) {
      playerRef.current.pauseVideo();
      stopPolling();
    } else {
      playerRef.current.playVideo();
      startPolling();
    }
  }, [paused, stopPolling, startPolling]);

  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const handleReady = (e: YouTubeEvent) => {
    playerRef.current = e.target;
    onReady();
  };

  const handleStateChange = (e: YouTubeEvent) => {
    // 1 = playing
    if (e.data === 1) {
      startPolling();
    } else {
      stopPolling();
    }
  };

  return (
    <div className="video-container">
      <YouTube
        videoId={videoId}
        opts={{
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            controls: 1,
            modestbranding: 1,
            rel: 0,
          },
        }}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="youtube-embed"
        iframeClassName="youtube-iframe"
      />
    </div>
  );
}
