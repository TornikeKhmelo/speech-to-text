import { NextRequest, NextResponse } from "next/server";
import { Buffer } from "node:buffer";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const elevenApiKey = process.env.ELEVENLABS_API_KEY;
    const googleKey = process.env.GOOGLE_TRANSLATE_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID;
    const ttsModelId = process.env.ELEVENLABS_TTS_MODEL_ID || "eleven_v3";
    const sttModelId = process.env.ELEVENLABS_STT_MODEL_ID || "scribe_v2";

    if (!elevenApiKey) {
      return NextResponse.json(
        { error: "ELEVENLABS_API_KEY is not configured on the server." },
        { status: 500 },
      );
    }

    if (!googleKey) {
      return NextResponse.json(
        { error: "GOOGLE_TRANSLATE_API_KEY is not configured on the server." },
        { status: 500 },
      );
    }

    if (!voiceId) {
      return NextResponse.json(
        { error: "ELEVENLABS_VOICE_ID is not configured on the server." },
        { status: 500 },
      );
    }

    const contentType = req.headers.get("content-type") || "";
    if (!contentType.startsWith("multipart/form-data")) {
      return NextResponse.json(
        { error: "Expected multipart/form-data with an 'audio' file field." },
        { status: 400 },
      );
    }

    const formData = await req.formData();
    const audio = formData.get("audio");

    if (!(audio instanceof Blob)) {
      return NextResponse.json(
        { error: "Missing or invalid 'audio' file field." },
        { status: 400 },
      );
    }

    // 1) ElevenLabs STT: audio -> English text
    const sttForm = new FormData();
    sttForm.append("file", audio, "audio.webm");
    sttForm.append("model_id", sttModelId);
    // Let model auto-detect language; we only speak English here

    const sttRes = await fetch("https://api.elevenlabs.io/v1/speech-to-text", {
      method: "POST",
      headers: {
        "xi-api-key": elevenApiKey,
      },
      body: sttForm,
    });

    if (!sttRes.ok) {
      const text = await sttRes.text();
      console.error("ElevenLabs STT error:", text);
      return NextResponse.json(
        { error: "Failed to transcribe audio with ElevenLabs." },
        { status: 502 },
      );
    }

    const sttJson: any = await sttRes.json();
    const englishText: string =
      sttJson?.text ||
      sttJson?.transcript ||
      sttJson?.data?.text ||
      "";

    if (!englishText) {
      return NextResponse.json(
        { error: "ElevenLabs STT returned no text." },
        { status: 502 },
      );
    }

    // 2) Translate English -> Georgian via Google Translate v2
    const translateRes = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${googleKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: englishText,
          source: "en",
          target: "ka",
          format: "text",
        }),
      },
    );

    if (!translateRes.ok) {
      const text = await translateRes.text();
      console.error("Google Translate error:", text);
      return NextResponse.json(
        { error: "Failed to translate text to Georgian." },
        { status: 502 },
      );
    }

    const translateJson: any = await translateRes.json();
    const georgianText: string =
      translateJson?.data?.translations?.[0]?.translatedText || "";

    if (!georgianText) {
      return NextResponse.json(
        { error: "Translator returned no Georgian text." },
        { status: 502 },
      );
    }

    // 3) ElevenLabs TTS: Georgian text -> spoken Georgian audio
    const ttsRes = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": elevenApiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: georgianText,
          model_id: ttsModelId,
        }),
      },
    );

    if (!ttsRes.ok) {
      const text = await ttsRes.text();
      console.error("ElevenLabs TTS error:", text);
      return NextResponse.json(
        { error: "Failed to synthesize Georgian speech with ElevenLabs." },
        { status: 502 },
      );
    }

    const audioBuffer = Buffer.from(await ttsRes.arrayBuffer());
    const audioBase64 = audioBuffer.toString("base64");

    return NextResponse.json({
      englishText,
      georgianText,
      audioBase64,
      mimeType: "audio/mpeg",
    });
  } catch (err) {
    console.error("Unexpected error in english-to-georgian route:", err);
    return NextResponse.json(
      { error: "Unexpected server error." },
      { status: 500 },
    );
  }
}

