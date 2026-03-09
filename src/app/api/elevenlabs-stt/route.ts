/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

export const runtime = "nodejs";

function cleanTranscript(raw: string): string {
  let text = raw;

  // Remove common filler words like "uh", "um", "mm", "er", "ah", etc.
  text = text.replace(
    /\b(uh|um|mm|er|ah|eh|hmm)\b[, ]*/gi,
    "",
  );

  // Fix simple stutters like "memo-memorizing" -> "memorizing"
  text = text.replace(/\b(\w{3,})-(\w{3,})\b/g, (_m, a: string, b: string) => {
    const al = a.toLowerCase();
    const bl = b.toLowerCase();
    if (bl.startsWith(al)) {
      return b;
    }
    return `${a}-${b}`;
  });

  // Fix partial + full word with space, like "dictio- dictions" -> "dictions"
  text = text.replace(
    /\b(\w{3,})-\s+(\w{3,})\b/g,
    (_m, a: string, b: string) => {
      const al = a.toLowerCase();
      const bl = b.toLowerCase();
      if (
        bl.startsWith(al.slice(0, Math.max(3, al.length - 1))) ||
        al.startsWith(bl.slice(0, Math.max(3, bl.length - 1)))
      ) {
        return b;
      }
      return `${a} ${b}`;
    },
  );

  return text.replace(/\s+/g, " ").trim();
}

export async function POST(req: NextRequest) {
  try {
    const elevenApiKey = process.env.ELEVENLABS_API_KEY;
    const sttModelId = process.env.ELEVENLABS_STT_MODEL_ID || "scribe_v2";

    if (!elevenApiKey) {
      return NextResponse.json(
        { error: "ELEVENLABS_API_KEY is not configured on the server." },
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

    const client = new ElevenLabsClient({
      apiKey: elevenApiKey,
    });

    const transcription = await client.speechToText.convert({
      file: audio,
      modelId: sttModelId,
      languageCode: "eng",
    } as any);

    const rawText: string =
      (transcription as any)?.text ||
      (transcription as any)?.transcript ||
      "";

    if (!rawText) {
      return NextResponse.json(
        { error: "ElevenLabs STT returned no text." },
        { status: 502 },
      );
    }

    const text = cleanTranscript(rawText);

    return NextResponse.json({ text, rawText });
  } catch (err: any) {
    console.error("Unexpected error in elevenlabs-stt route:", err);
    return NextResponse.json(
      {
        error: "Unexpected server error.",
        details: err?.message ?? String(err),
      },
      { status: 500 },
    );
  }
}


