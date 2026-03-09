"use client";

import { useEffect, useState } from "react";
import { useAudioRecorder } from "react-use-audio-recorder";

function base64ToBlobUrl(base64: string, mimeType: string) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

export default function EnglishToGeorgianVoice() {
  const [englishText, setEnglishText] = useState("");
  const [georgianText, setGeorgianText] = useState("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("Idle");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    return () => {
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const handleStop = () => {
    stopRecording(async (blob) => {
      if (!blob) {
        setStatus("No audio captured.");
        return;
      }

      try {
        setIsSubmitting(true);
        setStatus("Sending to server (STT + translate + TTS)...");

        const form = new FormData();
        form.append("audio", blob, "audio.webm");

        const res = await fetch("/api/english-to-georgian", {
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

        setEnglishText(data.englishText || "");
        setGeorgianText(data.georgianText || "");

        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }

        if (data.audioBase64) {
          const url = base64ToBlobUrl(
            data.audioBase64,
            data.mimeType || "audio/mpeg",
          );
          setAudioUrl(url);
        }

        setStatus("Done.");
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

  return (
    <section
      style={{
        padding: "2rem",
        background:
          "radial-gradient(circle at bottom left, #1e293b, #020617 60%)",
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
        English → Georgian (ElevenLabs)
      </h2>
      <p
        style={{
          fontSize: "0.9rem",
          color: "#94a3b8",
          marginBottom: "1.25rem",
          lineHeight: 1.5,
        }}
      >
        Record English speech. It will be transcribed with ElevenLabs, translated
        to Georgian, shown as text, and spoken back in Georgian.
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
          Stop & translate
        </button>
      </div>

      <p
        style={{
          fontSize: "0.85rem",
          marginBottom: "1rem",
          color: "#d4d4d8",
        }}
      >
        <strong>Status:</strong> {isRecording ? "Recording…" : status}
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
            English (recognized):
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
            {englishText || (
              <span style={{ color: "#64748b" }}>
                Record something in English to see it here…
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
            Georgian (translated + spoken):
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
            {georgianText || (
              <span style={{ color: "#64748b" }}>
                After processing, Georgian text will appear here…
              </span>
            )}
          </p>

          {audioUrl && (
            <audio
              controls
              src={audioUrl}
              style={{ width: "100%", marginTop: "0.75rem" }}
            />
          )}
        </div>
      </div>
    </section>
  );
}

