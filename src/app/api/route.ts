import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const data = await req.formData();
    const theFile: File | null = data.get("file") as unknown as File;

    if (!theFile) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const transcription = await openai.audio.transcriptions.create({
      file: theFile,
      model: "whisper-1",
    });

    // In modern OpenAI SDK, it returns an object with 'text' property
    return NextResponse.json({ output: transcription.text });
  } catch (error: unknown) {
    console.error("Transcription error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to transcribe audio";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}