"use client";

import { useState } from "react";
import { useAudioRecorder } from "react-use-audio-recorder";

export default function RecorderTest() {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const {
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    recordingStatus,
  } = useAudioRecorder();

  const isRecording = recordingStatus === "recording";
  const isPaused = recordingStatus === "paused";

  const handleStop = () => {
    stopRecording((blob, blobURL) => {
      if (blobURL) {
        setAudioUrl(blobURL);
        return;
      }
      if (blob) {
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      } else {
        setAudioUrl(null);
      }
    });
  };

  const handlePauseResume = () => {
    if (isRecording) {
      pauseRecording();
    } else if (isPaused) {
      resumeRecording();
    }
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#09090b",
        color: "#fafafa",
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        padding: "2rem",
      }}
    >
      <div
        style={{
          maxWidth: 480,
          width: "100%",
          borderRadius: 16,
          padding: "1.75rem",
          background:
            "radial-gradient(circle at top left, #1e293b, #020617 60%)",
          boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600, marginBottom: "0.5rem" }}>
          Audio Recorder Test
        </h1>
        <p
          style={{
            fontSize: "0.9rem",
            color: "#e5e5e5",
            marginBottom: "1.5rem",
            lineHeight: 1.5,
          }}
        >
          This is a minimal test page using{" "}
          <code style={{ background: "rgba(15,23,42,0.9)", padding: "0.1rem 0.4rem", borderRadius: 4 }}>
            react-use-audio-recorder
          </code>
          . Grant microphone access, then record a short clip and play it back.
        </p>

        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            marginBottom: "1rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={startRecording}
            disabled={isRecording}
            style={{
              padding: "0.5rem 0.9rem",
              borderRadius: 999,
              border: "none",
              cursor: isRecording ? "not-allowed" : "pointer",
              background: isRecording ? "#4b5563" : "#dc2626",
              color: "#f9fafb",
              fontWeight: 500,
            }}
          >
            Start
          </button>
          <button
            type="button"
            onClick={handlePauseResume}
            disabled={!isRecording && !isPaused}
            style={{
              padding: "0.5rem 0.9rem",
              borderRadius: 999,
              border: "1px solid rgba(148,163,184,0.8)",
              cursor: !isRecording && !isPaused ? "not-allowed" : "pointer",
              background: "transparent",
              color: "#e5e7eb",
              fontWeight: 500,
            }}
          >
            {isPaused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            onClick={handleStop}
            disabled={!isRecording && !isPaused}
            style={{
              padding: "0.5rem 0.9rem",
              borderRadius: 999,
              border: "none",
              cursor: !isRecording && !isPaused ? "not-allowed" : "pointer",
              background: "#16a34a",
              opacity: !isRecording && !isPaused ? 0.5 : 1,
              color: "#f9fafb",
              fontWeight: 500,
            }}
          >
            Stop
          </button>
        </div>

        <p
          style={{
            fontSize: "0.9rem",
            marginBottom: "1rem",
            color: "#d4d4d8",
          }}
        >
          <strong>Status:</strong>{" "}
          {isRecording
            ? "Recording…"
            : isPaused
            ? "Paused"
            : audioUrl
            ? "Recorded"
            : "Idle"}
        </p>

        {audioUrl && (
          <div style={{ marginTop: "1rem" }}>
            <audio
              controls
              src={audioUrl}
              style={{ width: "100%", marginBottom: "0.75rem" }}
            />
            <a
              href={audioUrl}
              download="recording.webm"
              style={{
                fontSize: "0.85rem",
                color: "#38bdf8",
                textDecoration: "underline",
              }}
            >
              Download recording
            </a>
          </div>
        )}
      </div>
    </main>
  );
}
