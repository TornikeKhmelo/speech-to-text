import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST() {
  const apiKey = process.env.ELEVENLABS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "ELEVENLABS_API_KEY is not configured on the server." },
      { status: 500 },
    );
  }

  try {
    const res = await fetch(
      "https://api.elevenlabs.io/v1/single-use-token/realtime_scribe",
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
        },
      },
    );

    if (!res.ok) {
      const text = await res.text();
      console.error("ElevenLabs token error:", text);
      return NextResponse.json(
        { error: "Failed to create ElevenLabs realtime token." },
        { status: 502 },
      );
    }

    const json = (await res.json()) as { token: string };
    return NextResponse.json({ token: json.token });
  } catch (err) {
    console.error("Unexpected error creating ElevenLabs token:", err);
    return NextResponse.json(
      { error: "Unexpected server error while creating token." },
      { status: 500 },
    );
  }
}

