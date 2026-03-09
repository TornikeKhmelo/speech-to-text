"use client";

import dynamic from "next/dynamic";

const RecorderTest = dynamic(() => import("./RecorderTest"), {
  ssr: false,
  loading: () => (
    <div style={{ padding: "2rem", color: "#94a3b8" }}>Loading recorder…</div>
  ),
});

const SpeechToTextToSpeech = dynamic(() => import("./SpeechToTextToSpeech"), {
  ssr: false,
  loading: () => (
    <div style={{ padding: "2rem", color: "#94a3b8" }}>Loading speech…</div>
  ),
});

const EnglishToGeorgianVoice = dynamic(
  () => import("./EnglishToGeorgianVoice"),
  {
    ssr: false,
    loading: () => (
      <div style={{ padding: "2rem", color: "#94a3b8" }}>
        Loading English → Georgian…
      </div>
    ),
  },
);

const ElevenLabsSttOnly = dynamic(() => import("./ElevenLabsSttOnly"), {
  ssr: false,
  loading: () => (
    <div style={{ padding: "2rem", color: "#94a3b8" }}>
      Loading ElevenLabs STT…
    </div>
  ),
});

const ElevenLabsRealtimeStt = dynamic(
  () => import("./ElevenLabsRealtimeStt"),
  {
    ssr: false,
    loading: () => (
      <div style={{ padding: "2rem", color: "#94a3b8" }}>
        Loading realtime STT…
      </div>
    ),
  },
);

export default function Home() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#09090b",
        color: "#fafafa",
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        padding: "2rem",
        maxWidth: 640,
        margin: "0 auto",
      }}
    >
      {/* <RecorderTest /> */}
      {/* <SpeechToTextToSpeech /> */}
      {/* <ElevenLabsSttOnly /> */}
      <ElevenLabsRealtimeStt />
      {/* <EnglishToGeorgianVoice /> */}
    </div>
  );
}
