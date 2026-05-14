import { useRef, useEffect, useState } from "react";

interface Props {
  url: string;
  paused: boolean;
  startTime?: number;
  maxTime?: number;
  onTimeUpdate: (currentTime: number) => void;
  onReady: () => void;
}

export function LocalPlayer({ url, paused, startTime, maxTime, onTimeUpdate, onReady }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState(false);
  const [ccEnabled, setCcEnabled] = useState(true);
  const [currentCaption, setCurrentCaption] = useState("");
  const [hasTrack, setHasTrack] = useState(false);
  const filename = url.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "";
  const trackUrl = `/videos/${filename}.vtt`;

  useEffect(() => {
    fetch(trackUrl, { method: "HEAD" })
      .then(res => setHasTrack(res.ok))
      .catch(() => setHasTrack(false));
  }, [trackUrl]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hasTrack) return;

    const checkTrack = () => {
      const track = video.textTracks[0];
      if (!track) return;

      track.mode = ccEnabled ? "hidden" : "disabled";

      const onCueChange = () => {
        if (!track.activeCues || track.activeCues.length === 0) {
          setCurrentCaption("");
          return;
        }
        const cue = track.activeCues[0] as VTTCue;
        setCurrentCaption(cue.text);
      };

      track.addEventListener("cuechange", onCueChange);
      return () => track.removeEventListener("cuechange", onCueChange);
    };

    const cleanup = checkTrack();
    const timer = setTimeout(() => {
      cleanup?.();
      checkTrack();
    }, 500);

    return () => {
      cleanup?.();
      clearTimeout(timer);
    };
  }, [hasTrack, ccEnabled]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  }, [paused]);

  const handleCanPlay = () => {
    if (videoRef.current && startTime && videoRef.current.currentTime < startTime) {
      videoRef.current.currentTime = startTime;
    }
    onReady();
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;

    if (maxTime && videoRef.current.currentTime >= maxTime) {
      videoRef.current.currentTime = maxTime;
      videoRef.current.pause();
    }

    onTimeUpdate(videoRef.current.currentTime);
  };

  const handleSeeking = () => {
    if (!videoRef.current || !maxTime) return;
    if (videoRef.current.currentTime > maxTime) {
      videoRef.current.currentTime = maxTime;
    }
  };

  if (error) {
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
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <p style={{ color: "#EFF6FE", fontFamily: "'Lato', sans-serif", fontSize: "1.2rem" }}>
          Unable to load video
        </p>
        <p style={{ color: "rgba(223,237,221,0.5)", fontFamily: "'Inter', sans-serif", fontSize: "0.9rem" }}>
          Check the video URL or try a different source
        </p>
      </div>
    );
  }

  return (
    <div className="video-container">
      <video
        ref={videoRef}
        src={url}
        className="local-video"
        onTimeUpdate={handleTimeUpdate}
        onCanPlay={handleCanPlay}
        onSeeking={handleSeeking}
        onError={() => setError(true)}
        autoPlay
        playsInline
        controls
        crossOrigin="anonymous"
      >
        {hasTrack && (
          <track
            kind="subtitles"
            src={trackUrl}
            srcLang="en"
            label="English"
            default
          />
        )}
      </video>

      {/* CC toggle button */}
      <button
        onClick={() => setCcEnabled(!ccEnabled)}
        style={{
          position: "absolute",
          bottom: "60px",
          right: "12px",
          zIndex: 20,
          background: ccEnabled ? "rgba(135,91,209,0.85)" : "rgba(0,0,0,0.5)",
          border: ccEnabled ? "2px solid #875BD1" : "2px solid rgba(255,255,255,0.3)",
          borderRadius: "6px",
          color: "#fff",
          padding: "4px 10px",
          fontSize: "0.75rem",
          fontFamily: "'Inter', sans-serif",
          fontWeight: 700,
          cursor: "pointer",
          letterSpacing: "0.05em",
          transition: "all 0.2s",
        }}
      >
        CC
      </button>

      {/* Caption display */}
      {ccEnabled && currentCaption && (
        <div
          style={{
            position: "absolute",
            bottom: "70px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 15,
            background: "rgba(0,0,0,0.75)",
            color: "#fff",
            padding: "6px 16px",
            borderRadius: "6px",
            fontSize: "clamp(0.85rem, 1.8vw, 1.1rem)",
            fontFamily: "'Inter', sans-serif",
            maxWidth: "80%",
            textAlign: "center",
            lineHeight: 1.4,
            pointerEvents: "none",
          }}
        >
          {currentCaption}
        </div>
      )}
    </div>
  );
}
