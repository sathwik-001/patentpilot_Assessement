import { NextResponse } from "next/server";
import { searchPatents } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { smiles, target, indication } = body;

    if (!smiles) {
      return NextResponse.json({ error: "SMILES molecular string is required" }, { status: 400 });
    }

    const apiKey = request.headers.get("x-api-key") || undefined;
    
    const results = await searchPatents({ smiles, target, indication }, apiKey);
    return NextResponse.json(results);
  } catch (error: unknown) {
    console.error("API search route error:", error);
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Failed to retrieve patents" }, { status: 500 });
  }
}
