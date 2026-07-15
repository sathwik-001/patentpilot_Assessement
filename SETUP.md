# PatentPilot — Setup Instructions

Complete guide for setting up and running PatentPilot locally.

---

## Prerequisites

| Requirement | Minimum Version | Tested On |
|-------------|----------------|-----------|
| **Node.js** | v18.0.0 | v22.19.0 |
| **npm** | v9.0.0 | v10.9.3 |
| **Gemini API Key** | — | Optional but recommended |
| **OS** | macOS / Linux / Windows | macOS |

---

## Step 1 — Clone and Install

```bash
# Clone the repository
git clone https://github.com/sathwik-001/patentpilot_Assessement.git
cd patentpilot_Assessement

# Install all dependencies
npm install
```

This installs:
- `next@16.2.10` — Next.js framework (App Router)
- `react@19.2.4` / `react-dom@19.2.4` — React 19
- `@google/generative-ai@^0.24.1` — Google Gemini SDK
- `lucide-react@^1.24.0` — Icon library
- TypeScript, ESLint, and type definitions (dev dependencies)

---

## Step 2 — Configure Gemini API Key

PatentPilot supports two modes depending on whether a Gemini API key is provided:

### Option A — Server-Side Environment Variable (Recommended)

Create a `.env.local` file in the project root:

```bash
# .env.local
GEMINI_API_KEY=AIzaSy...your-key-here
```

> This file is already in `.gitignore` — your key will never be committed.

### Option B — Client-Side UI

Skip the `.env.local` file entirely. Once the app is running:
1. Click the **⚙ LLM Configurations** gear icon in the bottom-left sidebar
2. Paste your Gemini API key
3. Click **Save Key**

The key is stored in your browser's `localStorage` and sent via request headers.

### No API Key (Sandbox Mode)

If no key is configured, PatentPilot runs in **Sandbox Mode**:
- Real PubChem patent IDs are still fetched for every compound
- Patents are populated using the synthetic template compiler
- All UI features work fully — you can review, flag, and export
- The workspace header shows an amber **"Simulation mode (Keyless)"** badge

### With API Key (Live Mode)

When a key is configured:
- Gemini 1.5 Flash is called for 12 AI-analyzed, high-fidelity patent entries
- FTO reports are generated using genuine Gemini legal-style analysis
- The workspace header shows a green **"LLM Live Connection"** badge

---

## Step 3 — Run the Application

### Development Server (with hot reload)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build    # Compile TypeScript and create optimized bundle
npm run start    # Serve the production build
```

Open [http://localhost:3000](http://localhost:3000).

---

## Step 4 — Verify Everything Works

1. Open [http://localhost:3000](http://localhost:3000) — you should see the PatentPilot landing page
2. Click **"Open Workspace"** to navigate to the FTO dashboard
3. Check the top-right header for the connection badge:
   - 🟢 **"LLM Live Connection"** = Gemini API key is active
   - 🟡 **"Simulation mode (Keyless)"** = Sandbox mode
4. Click one of the preset examples: **Imatinib**, **Aspirin**, **Remdesivir**, or **Paracetamol**
5. Click **Search Patents** — the patent grid populates with real PubChem-registered patent IDs
6. Use **Flag**, **Exclude**, or **Approve** to review individual patents
7. Click **Generate FTO Report** — a structured patentability assessment appears and the page auto-scrolls to it

---

## Project Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start development server with hot reload (Turbopack) |
| `npm run build` | Compile TypeScript and create optimized production bundle |
| `npm run start` | Serve the production build on port 3000 |
| `npm run lint` | Run ESLint across all source files |

---

## Project Structure

```
patentpilot/
├── src/
│   ├── app/
│   │   ├── page.tsx                     # Landing page
│   │   ├── globals.css                  # Global design system (obsidian dark mode)
│   │   ├── layout.tsx                   # Root layout with metadata
│   │   ├── workspace/
│   │   │   └── page.tsx                # Main FTO workspace dashboard
│   │   └── api/
│   │       ├── search/route.ts         # Chemical lookup + patent retrieval
│   │       ├── generate-report/route.ts # FTO report compilation
│   │       ├── analyze-patent/route.ts  # Single patent deep-dive
│   │       └── history/route.ts        # Session persistence
│   └── lib/
│       └── gemini.ts                   # Core engine: PubChem, Gemini, FTO scoring
├── data/
│   └── history.json                    # Local session store (auto-created)
├── .env.local                          # Gemini API key (gitignored)
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

---

## Troubleshooting

### `npm install` fails
- Ensure Node.js v18+ is installed: `node -v`
- Clear npm cache and retry: `npm cache clean --force && npm install`

### Gemini API errors
- Verify your API key is valid at [Google AI Studio](https://aistudio.google.com/apikey)
- Check `.env.local` has no extra whitespace around the key
- Restart the dev server after changing `.env.local`

### Port 3000 already in use
```bash
# Find and kill the process using port 3000
lsof -ti:3000 | xargs kill -9
npm run dev
```

### PubChem API timeouts
- PubChem REST API is publicly available but may be slow under high load
- The app handles timeouts gracefully and falls back to synthetic data
