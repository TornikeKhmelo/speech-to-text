"use client";

import { useEffect, useState } from "react";
import { useAudioRecorder } from "react-use-audio-recorder";

export default function ElevenLabsSttOnly() {
  const [lastSegment, setLastSegment] = useState("");
  const [fullText, setFullText] = useState("");
  const [status, setStatus] = useState("Idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);

  const {
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    recordingStatus,
  } = useAudioRecorder();

  const isRecording = recordingStatus === "recording";
  const isPaused = recordingStatus === "paused";

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("elevenlabs_stt_full_text");
    if (saved) {
      setFullText(saved);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("elevenlabs_stt_full_text", fullText);
  }, [fullText]);

  const handleStop = () => {
    stopRecording(async (blob) => {
      if (!blob) {
        setStatus("No audio captured.");
        return;
      }

      // Save recording so it can be played / downloaded later
      if (recordingUrl) {
        URL.revokeObjectURL(recordingUrl);
      }
      const url = URL.createObjectURL(blob);
      setRecordingUrl(url);

      try {
        setIsSubmitting(true);
        setStatus("Sending to ElevenLabs STT…");

        const form = new FormData();
        form.append("audio", blob, "audio.webm");

        const res = await fetch("/api/elevenlabs-stt", {
          method: "POST",
          body: form,
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          const message =
            (errJson && (errJson.error as string)) ||
            `Request failed with status ${res.status}`;
          setStatus(`Error: ${message}`);
          return;
        }

        const data = await res.json();
        const text = (data.text as string) || "";

        setLastSegment(text);
        setFullText((prev) =>
          prev ? `${prev.trim()} ${text.trim()}`.trim() : text.trim(),
        );
        setStatus("Transcription updated.");
      } catch (error) {
        console.error(error);
        setStatus("Unexpected error sending audio.");
      } finally {
        setIsSubmitting(false);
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

  const clearAll = () => {
    setLastSegment("");
    setFullText("");
    setStatus("Cleared.");
    if (recordingUrl) {
      URL.revokeObjectURL(recordingUrl);
      setRecordingUrl(null);
    }
  };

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
        ElevenLabs Speech → Text
      </h2>
      <p
        style={{
          fontSize: "0.9rem",
          color: "#94a3b8",
          marginBottom: "1.25rem",
          lineHeight: 1.5,
        }}
      >
        Record speech, send it to ElevenLabs Speech-to-Text, and build up a
        transcript step by step.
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
          disabled={isRecording || isSubmitting}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: isRecording || isSubmitting ? "not-allowed" : "pointer",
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
          Stop & save segment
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
          Clear text
        </button>
      </div>

      <p
        style={{
          fontSize: "0.85rem",
          marginBottom: "1rem",
          color: "#d4d4d8",
        }}
      >
        <strong>Status:</strong>{" "}
        {isRecording ? "Recording…" : isSubmitting ? "Sending…" : status}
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
            Last segment:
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
                Your most recent transcription will appear here…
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
                Each time you stop recording, the text will be appended here…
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

