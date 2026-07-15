import { NextResponse } from "next/server";
import { generateFTOReport } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, reviewedPatents } = body;

    if (!query || !reviewedPatents) {
      return NextResponse.json({ error: "Query and reviewedPatents array are required" }, { status: 400 });
    }

    const apiKey = request.headers.get("x-api-key") || undefined;
    
    const report = await generateFTOReport(query, reviewedPatents, apiKey);
    return NextResponse.json(report);
  } catch (error: unknown) {
    console.error("API generate-report route error:", error);
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Failed to generate FTO report" }, { status: 500 });
  }
}
