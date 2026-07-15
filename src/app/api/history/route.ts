import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface HistoryItem {
  id: string;
  timestamp: string;
  query: {
    smiles: string;
    target?: string;
    indication?: string;
  };
  chemData: Record<string, unknown>;
  patents: Record<string, unknown>[];
  report: Record<string, unknown> | null;
}

const getDbPath = () => {
  const dbDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  return path.join(dbDir, "history.json");
};

const readHistory = (): HistoryItem[] => {
  const filePath = getDbPath();
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([]));
    return [];
  }
  try {
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data) as HistoryItem[];
  } catch (err) {
    console.error("Read history database error", err);
    return [];
  }
};

const writeHistory = (history: HistoryItem[]) => {
  const filePath = getDbPath();
  fs.writeFileSync(filePath, JSON.stringify(history, null, 2));
};

export async function GET() {
  try {
    const data = readHistory();
    // Sort descending by timestamp
    const sorted = [...data].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return NextResponse.json(sorted);
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Failed to load history" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const item = await request.json() as Partial<HistoryItem>;
    const history = readHistory();

    const existingIndex = history.findIndex((h) => h.id === item.id);
    if (existingIndex > -1) {
      history[existingIndex] = {
        ...history[existingIndex],
        ...item,
        timestamp: item.timestamp || history[existingIndex].timestamp
      } as HistoryItem;
    } else {
      history.push({
        id: item.id || `hist_${Date.now()}`,
        timestamp: new Date().toISOString(),
        query: item.query || { smiles: "" },
        chemData: item.chemData || {},
        patents: item.patents || [],
        report: item.report || null
      });
    }

    writeHistory(history);
    return NextResponse.json({ success: true, history });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Failed to save history" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    let history = readHistory();
    if (id) {
      history = history.filter((h) => h.id !== id);
    } else {
      history = [];
    }

    writeHistory(history);
    return NextResponse.json({ success: true, history });
  } catch (error: unknown) {
    const err = error as Error;
    return NextResponse.json({ error: err.message || "Failed to modify history" }, { status: 500 });
  }
}
