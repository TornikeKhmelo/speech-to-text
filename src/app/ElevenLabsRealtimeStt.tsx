"use client";

import { useEffect, useRef, useState } from "react";
import { useScribe } from "@elevenlabs/react";

export default function ElevenLabsRealtimeStt() {
  const [partial, setPartial] = useState("");
  const [last, setLast] = useState("");
  const [full, setFull] = useState("");
  const [status, setStatus] = useState("Idle");
  const [isStarting, setIsStarting] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const allChunksRef = useRef<Blob[]>([]);

  const scribe = useScribe({
    modelId: "scribe_v2_realtime",
    onPartialTranscript: (data) => {
      setPartial(data.text ?? "");
    },
    onCommittedTranscript: (data) => {
      const text = data.text ?? "";
      if (!text) return;
      setLast(text);
      setFull((prev) =>
        prev ? `${prev.trim()} ${text.trim()}`.trim() : text.trim(),
      );
    },
  });

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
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

  const startLocalRecording = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
    mediaRecorderRef.current = recorder;
    allChunksRef.current = [];

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        allChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      if (allChunksRef.current.length > 0) {
        if (recordingUrl) {
          URL.revokeObjectURL(recordingUrl);
        }
        const blob = new Blob(allChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        setRecordingUrl(url);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };

    recorder.start();
  };

  const stopLocalRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  const handleStart = async () => {
    if (scribe.isConnected) return;
    try {
      setIsStarting(true);
      setStatus("Requesting token and microphone…");

      const res = await fetch("/api/elevenlabs-token", { method: "POST" });
      if (!res.ok) {
        setStatus("Failed to get ElevenLabs token.");
        return;
      }
      const { token } = (await res.json()) as { token: string };

      await scribe.connect({
        token,
        microphone: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      await startLocalRecording();

      setStatus("Listening…");
    } catch (err) {
      console.error("Error starting scribe", err);
      setStatus("Could not start realtime transcription.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleStop = async () => {
    if (!scribe.isConnected) return;
    try {
      setStatus("Stopping…");
      await scribe.disconnect();
    } catch (err) {
      console.error("Error stopping scribe", err);
      setStatus("Error while stopping.");
    } finally {
      stopLocalRecording();
      setStatus("Stopped.");
    }
  };

  const clearAll = () => {
    setPartial("");
    setLast("");
    setFull("");
    setStatus("Cleared.");
    allChunksRef.current = [];
    if (recordingUrl) {
      URL.revokeObjectURL(recordingUrl);
      setRecordingUrl(null);
    }
  };

  const isConnected = scribe.isConnected;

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
        ElevenLabs Realtime Speech → Text
      </h2>
      <p
        style={{
          fontSize: "0.9rem",
          color: "#94a3b8",
          marginBottom: "1.25rem",
          lineHeight: 1.5,
        }}
      >
        Speak into your microphone. Partial text updates live, committed chunks
        are appended to the full text. Your full recording is saved below.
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
          onClick={handleStart}
          disabled={isConnected || isStarting}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: isConnected || isStarting ? "not-allowed" : "pointer",
            background: isConnected ? "#4b5563" : "#dc2626",
            color: "#f9fafb",
            fontWeight: 500,
          }}
        >
          {isStarting ? "Starting…" : "Start"}
        </button>
        <button
          type="button"
          onClick={handleStop}
          disabled={!isConnected}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: !isConnected ? "not-allowed" : "pointer",
            background: "#16a34a",
            opacity: !isConnected ? 0.5 : 1,
            color: "#f9fafb",
            fontWeight: 500,
          }}
        >
          Stop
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
          color: "d4d4d8",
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
            Partial segment (live):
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
            {partial || (
              <span style={{ color: "#64748b" }}>
                Live transcription will appear here while you speak…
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
            {last || (
              <span style={{ color: "#64748b" }}>
                When ElevenLabs commits a chunk, it will appear here…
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
            Full text (all committed segments):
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
            {full || (
              <span style={{ color: "#64748b" }}>
                As you speak and chunks are committed, they&apos;ll be appended
                here…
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

