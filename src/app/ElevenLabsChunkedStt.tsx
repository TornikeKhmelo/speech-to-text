"use client";

import { useEffect, useRef, useState } from "react";

type MediaRecorderState = "inactive" | "recording" | "paused";

export default function ElevenLabsChunkedStt() {
  const [fullText, setFullText] = useState("");
  const [lastSegment, setLastSegment] = useState("");
  const [partialSegment, setPartialSegment] = useState("");
  const [status, setStatus] = useState("Idle");
  const [isStarting, setIsStarting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const allChunksRef = useRef<Blob[]>([]);
  const stateRef = useRef<MediaRecorderState>("inactive");

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && stateRef.current !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (recordingUrl) {
        URL.revokeObjectURL(recordingUrl);
      }
    };
  }, [recordingUrl]);

  const sendChunkToStt = async (blob: Blob) => {
    try {
      const form = new FormData();
      form.append("audio", blob, "chunk.webm");

      const res = await fetch("/api/elevenlabs-stt", {
        method: "POST",
        body: form,
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        const message =
          (errJson && (errJson.error as string)) ||
          `Request failed with status ${res.status}`;
        setStatus(`Error from STT: ${message}`);
        return;
      }

      const data = await res.json();
      const cleaned = (data.text as string) || "";

      if (!cleaned) {
        return;
      }

      setLastSegment(cleaned);
      setPartialSegment(cleaned);
      setFullText((prev) =>
        prev ? `${prev.trim()} ${cleaned.trim()}`.trim() : cleaned.trim(),
      );
      setStatus("Transcription updated.");
    } catch (err) {
      console.error("Error sending chunk to STT", err);
      setStatus("Unexpected error sending audio chunk to STT.");
    }
  };

  const startStreaming = async () => {
    if (mediaRecorderRef.current && stateRef.current === "recording") {
      return;
    }
    try {
      setIsStarting(true);
      setStatus("Requesting microphone access…");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      streamRef.current = stream;

      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });
      mediaRecorderRef.current = recorder;
      allChunksRef.current = [];
      setPartialSegment("");
      setLastSegment("");
      // Do not clear fullText; we append new segments

      recorder.ondataavailable = (event) => {
        if (!event.data || event.data.size === 0) return;

        // Save for full recording
        allChunksRef.current.push(event.data);

        // Send this 10s (or final) chunk to ElevenLabs
        sendChunkToStt(event.data);
      };

      recorder.onstart = () => {
        stateRef.current = "recording";
        setStatus("Recording & streaming chunks to STT…");
      };

      recorder.onstop = () => {
        stateRef.current = "inactive";
        setStatus("Stopped.");

        // Build a single Blob for full recording
        if (allChunksRef.current.length > 0) {
          if (recordingUrl) {
            URL.revokeObjectURL(recordingUrl);
          }
          const fullBlob = new Blob(allChunksRef.current, {
            type: "audio/webm",
          });
          const url = URL.createObjectURL(fullBlob);
          setRecordingUrl(url);
        }

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };

      recorder.start(10_000); // 10s chunks
      setStatus("Recording & streaming every 10 seconds…");
    } catch (err) {
      console.error("Error starting streaming recorder", err);
      setStatus("Failed to start microphone.");
    } finally {
      setIsStarting(false);
    }
  };

  const stopStreaming = () => {
    if (!mediaRecorderRef.current || stateRef.current !== "recording") return;
    setIsStopping(true);
    try {
      mediaRecorderRef.current.stop();
    } finally {
      setIsStopping(false);
    }
  };

  const clearAll = () => {
    setFullText("");
    setLastSegment("");
    setPartialSegment("");
    setStatus("Cleared.");
    allChunksRef.current = [];
    if (recordingUrl) {
      URL.revokeObjectURL(recordingUrl);
      setRecordingUrl(null);
    }
  };

  const isRecording = stateRef.current === "recording";

  return (
    <section
      style={{
        padding: "2rem",
        background:
          "radial-gradient(circle at top left, #1e293b, #020617 60%)",
        borderRadius: 16,
        marginTop: "1.5rem",
        boxShadow: "0 25px 50px rgba(0,0,0,0.5)",
      }}
    >
      <h2
        style={{
          fontSize: "1.25rem",
          fontWeight: 600,
          marginBottom: "0.5rem",
        }}
      >
        ElevenLabs Speech → Text (10s chunks)
      </h2>
      <p
        style={{
          fontSize: "0.9rem",
          color: "#94a3b8",
          marginBottom: "1.25rem",
          lineHeight: 1.5,
        }}
      >
        While you speak, audio is sent to ElevenLabs every 10 seconds. Each
        chunk updates the partial and last segment, and is appended to the full
        text. When you stop, the full recording is saved.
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
          onClick={startStreaming}
          disabled={isRecording || isStarting}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: isRecording || isStarting ? "not-allowed" : "pointer",
            background: isRecording ? "#4b5563" : "#dc2626",
            color: "#f9fafb",
            fontWeight: 500,
          }}
        >
          {isStarting ? "Starting…" : "Start streaming"}
        </button>
        <button
          type="button"
          onClick={stopStreaming}
          disabled={!isRecording || isStopping}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: !isRecording || isStopping ? "not-allowed" : "pointer",
            background: "#16a34a",
            opacity: !isRecording ? 0.5 : 1,
            color: "#f9fafb",
            fontWeight: 500,
          }}
        >
          {isStopping ? "Stopping…" : "Stop & save segment"}
        </button>
        <button
          type="button"
          onClick={clearAll}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "1px solid rgba(148,163,184,0.8)",
            background: "transparent",
            color: "#e5e7eb",
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          Clear text & recording
        </button>
      </div>

      <p
        style={{
          fontSize: "0.85rem",
          marginBottom: "1rem",
          color: "#d4d4d8",
        }}
      >
        <strong>Status:</strong> {status}
      </p>

      <div
        style={{
          display: "grid",
          gap: "1rem",
        }}
      >
        <div
          style={{
            padding: "1rem",
            background: "rgba(15,23,42,0.8)",
            borderRadius: 12,
            border: "1px solid rgba(71,85,105,0.5)",
          }}
        >
          <p
            style={{
              fontSize: "0.85rem",
              color: "#94a3b8",
              marginBottom: "0.5rem",
            }}
          >
            Partial segment (latest 10s chunk):
          </p>
          <p
            style={{
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "#f1f5f9",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {partialSegment || (
              <span style={{ color: "#64748b" }}>
                As you speak, each 10 second chunk will appear here…
              </span>
            )}
          </p>
        </div>

        <div
          style={{
            padding: "1rem",
            background: "rgba(15,23,42,0.8)",
            borderRadius: 12,
            border: "1px solid rgba(71,85,105,0.5)",
          }}
        >
          <p
            style={{
              fontSize: "0.85rem",
              color: "#94a3b8",
              marginBottom: "0.5rem",
            }}
          >
            Last committed segment:
          </p>
          <p
            style={{
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "#f1f5f9",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {lastSegment || (
              <span style={{ color: "#64748b" }}>
                The most recent completed chunk will appear here…
              </span>
            )}
          </p>
        </div>

        <div
          style={{
            padding: "1rem",
            background: "rgba(15,23,42,0.8)",
            borderRadius: 12,
            border: "1px solid rgba(71,85,105,0.5)",
          }}
        >
          <p
            style={{
              fontSize: "0.85rem",
              color: "#94a3b8",
              marginBottom: "0.5rem",
            }}
          >
            Full text (all segments):
          </p>
          <p
            style={{
              fontSize: "0.95rem",
              lineHeight: 1.6,
              color: "#f1f5f9",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {fullText || (
              <span style={{ color: "#64748b" }}>
                As chunks are processed, they&apos;ll be appended here…
              </span>
            )}
          </p>
        </div>

        {recordingUrl && (
          <div
            style={{
              padding: "1rem",
              background: "rgba(15,23,42,0.8)",
              borderRadius: 12,
              border: "1px solid rgba(71,85,105,0.5)",
            }}
          >
            <p
              style={{
                fontSize: "0.85rem",
                color: "#94a3b8",
                marginBottom: "0.5rem",
              }}
            >
              Saved recording:
            </p>
            <audio
              controls
              src={recordingUrl}
              style={{ width: "100%", marginBottom: "0.75rem" }}
            />
            <a
              href={recordingUrl}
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
    </section>
  );
}

