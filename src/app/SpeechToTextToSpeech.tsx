"use client";

import { useState, useEffect, useRef } from "react";

// declare global {
//   interface Window {
//     SpeechRecognition?: typeof SpeechRecognition;
//     webkitSpeechRecognition?: typeof SpeechRecognition;
//   }
// }

// const SpeechRecognitionAPI =
//   typeof window !== "undefined"
//     ? window.SpeechRecognition || window.webkitSpeechRecognition
//     : null;

export default function SpeechToTextToSpeech() {
  const [transcribedText, setTranscribedText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  // const recognitionRef = useRef<InstanceType<NonNullable<typeof SpeechRecognitionAPI>> | null>(null);

  // useEffect(() => {
  //   if (!SpeechRecognitionAPI) return;

  //   const recognition = new SpeechRecognitionAPI();
  //   recognition.continuous = true;
  //   recognition.interimResults = true;
  //   recognition.lang = "en-US";

  //   recognition.onresult = (event: SpeechRecognitionEvent) => {
  //     let final = "";
  //     let interim = "";
  //     for (let i = event.resultIndex; i < event.results.length; i++) {
  //       const transcript = event.results[i][0].transcript;
  //       if (event.results[i].isFinal) {
  //         final += transcript;
  //       } else {
  //         interim += transcript;
  //       }
  //     }
  //     if (final) {
  //       setTranscribedText((prev) => (prev ? `${prev} ${final}` : final).trim());
  //     }
  //   };

  //   recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
  //     console.error("Speech recognition error:", event.error);
  //     setIsListening(false);
  //   };

  //   recognition.onend = () => {
  //     setIsListening(false);
  //   };

  //   recognitionRef.current = recognition;
  //   return () => {
  //     recognition.abort();
  //     recognitionRef.current = null;
  //   };
  // }, []);

  // const startListening = () => {
  //   if (!recognitionRef.current) return;
  //   setTranscribedText("");
  //   recognitionRef.current.start();
  //   setIsListening(true);
  // };

  // const stopListening = () => {
  //   if (!recognitionRef.current) return;
  //   recognitionRef.current.stop();
  //   setIsListening(false);
  // };

  const speakText = () => {
    if (!transcribedText || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(transcribedText);
    utterance.lang = "en-US";
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const clearText = () => {
    setTranscribedText("");
    if (typeof window !== "undefined") window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  const isSupported =
    typeof window !== "undefined" &&
    // SpeechRecognitionAPI &&
    window.speechSynthesis;

  if (!isSupported) {
    return (
      <section
        style={{
          padding: "2rem",
          background: "rgba(30,41,59,0.5)",
          borderRadius: 16,
          marginTop: "1.5rem",
        }}
      >
        <h2 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>
          Speech to Text → Text to Speech
        </h2>
        <p style={{ color: "#94a3b8" }}>
          Speech recognition or synthesis is not supported in this browser. Try
          Chrome or Edge.
        </p>
      </section>
    );
  }

  return (
    <section
      style={{
        padding: "2rem",
        background: "radial-gradient(circle at top right, #1e293b, #0f172a 60%)",
        borderRadius: 16,
        marginTop: "1.5rem",
        boxShadow: "0 25px 50px rgba(0,0,0,0.3)",
      }}
    >
      {/* <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>
        Speech to Text → Text to Speech
      </h2> */}
      <p
        style={{
          fontSize: "0.9rem",
          color: "#94a3b8",
          marginBottom: "1.25rem",
          lineHeight: 1.5,
        }}
      >
        Speak to see text on the page, then click &quot;Speak&quot; to hear it read aloud.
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
          // onClick={isListening ? stopListening : startListening}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: "pointer",
            background: isListening ? "#dc2626" : "#2563eb",
            color: "#f9fafb",
            fontWeight: 500,
          }}
        >
          {isListening ? "Stop listening" : "Start listening"}
        </button>
        <button
          type="button"
          onClick={speakText}
          disabled={!transcribedText || isSpeaking}
          style={{
            padding: "0.5rem 0.9rem",
            borderRadius: 999,
            border: "none",
            cursor: transcribedText && !isSpeaking ? "pointer" : "not-allowed",
            background: transcribedText && !isSpeaking ? "#059669" : "#4b5563",
            color: "#f9fafb",
            fontWeight: 500,
          }}
        >
          {isSpeaking ? "Speaking…" : "Speak"}
        </button>
        <button
          type="button"
          onClick={clearText}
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
          Clear
        </button>
      </div>

      <div
        style={{
          minHeight: 120,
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
          Text on page:
        </p>
        <p
          style={{
            fontSize: "1rem",
            lineHeight: 1.6,
            color: "#f1f5f9",
            whiteSpace: "pre-wrap",
            wordBreak: "break-word",
          }}
        >
          {transcribedText || (
            <span style={{ color: "#64748b" }}>Your speech will appear here…</span>
          )}
        </p>
      </div>
    </section>
  );
}
