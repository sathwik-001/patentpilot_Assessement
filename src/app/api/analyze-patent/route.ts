import { NextResponse } from "next/server";
import { analyzePatentDetail } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { query, patent } = body;

    if (!query || !patent) {
      return NextResponse.json({ error: "SMILES query and Patent details are required" }, { status: 400 });
    }

    const apiKey = request.headers.get("x-api-key") || undefined;
    
    const analysis = await analyzePatentDetail(query, patent, apiKey);
    return NextResponse.json(analysis);
  } catch (error: unknown) {
    console.error("API analyze patent route error:", error);
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Failed to generate AI analysis" }, { status: 500 });
  }
}
