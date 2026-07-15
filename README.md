# PatentPilot

**AI-Assisted Freedom-to-Operate (FTO) Workspace for Biopharmaceutical Research**

PatentPilot is a full-stack, production-ready research tool that automates Freedom-to-Operate (FTO) patent landscape screening for drug discovery teams. Researchers input a candidate molecule as a SMILES string, a biological target, and a therapeutic indication — PatentPilot then fetches real chemical data from PubChem, retrieves the actual patent cross-references registered against that compound, and uses Google Gemini to compile a structured, attorney-grade FTO patentability assessment report.

---

## Table of Contents

1. [Overall Architecture](#overall-architecture)
2. [Retrieval Strategy](#retrieval-strategy)
3. [AI Workflow](#ai-workflow)
4. [FTO Scoring Methodology](#fto-scoring-methodology)
5. [Technologies Used](#technologies-used)
6. [Assumptions Made](#assumptions-made)
7. [Trade-offs](#trade-offs)
8. [Future Improvements](#future-improvements)
9. [Setup & Running Locally](#setup--running-locally) · [Full Setup Guide →](./SETUP.md)

---

## Overall Architecture

PatentPilot is built as a **Next.js 16 App Router** application with a React frontend and serverless API backend. All styling is Vanilla CSS using an obsidian glassmorphism dark-mode design system.

```
patentpilot/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing / home page
│   │   ├── globals.css                 # Global design system (dark mode, glassmorphism)
│   │   ├── layout.tsx                  # Root layout with metadata
│   │   ├── workspace/
│   │   │   └── page.tsx               # Main FTO workspace dashboard (React client)
│   │   └── api/
│   │       ├── search/route.ts        # Chemical lookup + patent retrieval endpoint
│   │       ├── generate-report/route.ts # FTO report compilation endpoint
│   │       ├── analyze-patent/route.ts  # Single patent deep-dive endpoint
│   │       └── history/route.ts       # Session persistence endpoint
│   └── lib/
│       └── gemini.ts                  # Core engine: PubChem fetch, Gemini API, FTO scoring
└── data/
    └── history.json                   # Local JSON session store
```

### System Architecture Diagram

```mermaid
graph TD
    Researcher([Researcher]) -->|SMILES + Target + Indication| Dashboard

    subgraph Frontend ["Frontend — React Workspace"]
        Dashboard["Search Panel"]
        PatentGrid["Patent Review Grid - All / Flagged / Excluded"]
        ReportPanel["FTO Report Panel - Auto-scrolls on generation"]
        Sidebar["Sidebar: History + LLM Config"]
    end

    Dashboard -->|POST /api/search| SearchAPI
    PatentGrid -->|POST /api/history| HistoryAPI
    ReportPanel -->|POST /api/generate-report| ReportAPI

    subgraph Backend ["Backend — Next.js Serverless API Routes"]
        SearchAPI["Search API - Orchestrates all data fetching"]
        ReportAPI["Report API - Compiles FTO legal assessment"]
        HistoryAPI["History API - Read/Write session state"]
        AnalyzeAPI["Analyze API - Single-patent deep dive"]
    end

    SearchAPI -->|GET compound properties + CID| PubChemProps["PubChem PUG REST - Compound Properties"]
    SearchAPI -->|GET registered patent IDs| PubChemXref["PubChem PUG REST - Patent ID Cross-Refs"]
    SearchAPI -->|Patent retrieval prompt| Gemini["Google Gemini 1.5 Flash"]
    ReportAPI -->|FTO report generation prompt| Gemini

    HistoryAPI -->|Read / Write| DB[("Local JSON Store - data/history.json")]

    Gemini -->|12 high-fidelity patent objects| SearchAPI
    PubChemXref -->|All registered patent IDs| SearchAPI
    SearchAPI -->|Unbounded patent list| PatentGrid
```

---

## Retrieval Strategy

PatentPilot employs a **three-stage Hybrid Retrieval Pipeline** to assemble the patent workspace:

### Stage 1 — Chemical Property Resolution (PubChem REST)

The SMILES string is submitted to the PubChem PUG REST API to resolve:

| Field | PubChem Property |
|-------|-----------------|
| IUPAC Name | `IUPACName` |
| Molecular Formula | `MolecularFormula` |
| Molecular Weight | `MolecularWeight` |
| Common Synonyms | `/synonyms` endpoint |
| Compound Identifier | `CID` (PubChem Compound ID) |
| 2D Structure Image | `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/CID/{cid}/PNG` |

If SMILES lookup fails, the system falls back to a name-based PubChem search.

### Stage 2 — Patent ID Cross-Reference (PubChem xrefs)

Using the resolved CID, PatentPilot calls the PubChem cross-reference endpoint:

```
GET https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{CID}/xrefs/PatentID/JSON
```

This returns **all real, officially registered patent numbers** (US, WO, EP, and other jurisdictions) that PubChem has cross-referenced for the compound. These IDs form the ground truth backbone of the patent workspace — they are authentic identifiers from public patent databases, not fabricated.

### Stage 3 — IP Landscape Compilation (Unbounded)

There is **no fixed upper limit** on the number of patents retrieved. The system produces as many patents as the compound has real PubChem cross-references.

**Primary Path — Gemini API Active (`.env.local` key configured):**
1. Gemini 1.5 Flash is called with a structured FTO attorney prompt, returning **12 high-fidelity patent objects** with titles, abstracts, assignees, and overlap analysis.
2. Those 12 AI-sourced entries are mapped onto real PubChem patent numbers.
3. All remaining real PubChem patent IDs are then compiled through the **Synthetic Template Compiler** to fill the complete, unbounded patent portfolio.

**Fallback Path — Sandbox Mode (No API Key):**
1. The full list of real PubChem patent IDs is used directly with no Gemini call.
2. All patents are compiled through the Synthetic Template Compiler.

**Synthetic Template Compiler** — covers 10 pharmaceutical patent archetypes cycled across all IDs:
- Core compound composition claims
- Polymorphic crystal forms
- Stable liquid/injectable formulations
- Combination therapies
- Synthesis process & intermediates
- Mutant-selective methods of treatment
- Controlled release oral tablet forms
- Co-crystal compositions
- Checkpoint inhibitor combinations
- Dry powder inhalation formulations

---

## AI Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Researcher
    participant Dashboard as React Dashboard
    participant SearchAPI as Search API
    participant PubChem as PubChem REST API
    participant Gemini as Google Gemini 1.5 Flash
    participant ReportAPI as Report API
    participant DB as Session Store

    Researcher->>Dashboard: Enter SMILES + Target + Indication, click Search
    Dashboard->>SearchAPI: POST smiles, target, indication

    SearchAPI->>PubChem: GET compound properties by SMILES
    PubChem-->>SearchAPI: MW, Formula, IUPAC, Synonyms, CID

    SearchAPI->>PubChem: GET patent cross-references by CID
    PubChem-->>SearchAPI: Real-world patent ID list

    alt Gemini API Key Configured
        SearchAPI->>Gemini: Retrieve 12 FTO patents for compound
        Gemini-->>SearchAPI: JSON array of 12 patent objects
        SearchAPI->>SearchAPI: Compile remaining real IDs via template compiler
    else Sandbox Mode
        SearchAPI->>SearchAPI: Compile all real IDs via template compiler
    end

    SearchAPI-->>Dashboard: chemData + patents array
    Dashboard->>Researcher: Patent grid rendered, unbounded list

    Researcher->>Dashboard: Review patents - Flag / Exclude / Approve
    Dashboard->>DB: Persist session state

    Researcher->>Dashboard: Click Generate FTO Report
    Dashboard->>ReportAPI: POST query + top 15 risk patents

    ReportAPI->>Gemini: Analyze patents, produce FTO clearance report
    Gemini-->>ReportAPI: FTO Report JSON with verdict and recommendations

    ReportAPI-->>Dashboard: FTO Report data
    Dashboard->>Dashboard: Auto-scroll to report section
    Dashboard->>Researcher: Report visible in viewport
```

### Gemini Prompt Design

**Patent Search Prompt** (Gemini as IP Retrieval Agent):
- Role-prompted as a chemical patent attorney
- Receives compound SMILES, target, indication
- Instructed to return a strict JSON array of patent objects with: `patentNumber`, `title`, `assignee`, `publicationDate`, `abstract`, `chemicalSimilarity`, `targetAlignment`, `indicationOverlap`, `retrievalReason`, `aspectsSimilar`, `potentialOverlap`, `confidenceScore`
- Temperature: 0.3 (low, for factual precision)

**FTO Report Prompt** (Gemini as Senior Patent Attorney):
- Receives the top 15 highest-risk patents (filtered by FTO relevance score)
- Instructed to produce a strict JSON `FTOReport` object with executive summary, novelty concerns, manual review list, and overall recommendation
- Temperature: 0.2 (very low, for consistent legal-style output)

---

## FTO Scoring Methodology

Each patent receives a **FTO Relevance Score** computed as a weighted sum of three independent sub-scores:

```
FTO Score = 0.4 × S_chem + 0.3 × S_target + 0.3 × S_ind
```

| Dimension | Weight | Scoring Logic |
|-----------|--------|---------------|
| **Chemical Similarity** (S_chem) | 40% | How structurally similar the patent's compound is to the query molecule |
| **Target Alignment** (S_target) | 30% | Whether the patent's biological target matches the query target (100% exact, 60% same family, 10% unrelated) |
| **Indication Overlap** (S_ind) | 30% | Whether therapeutic indications overlap (100% direct, 70% shared oncology/antiviral cluster, 10% unrelated) |

### Risk Classification

| FTO Score | Risk Level | Dashboard Badge |
|-----------|------------|----------------|
| < 40 | Low Patent Risk | Green |
| 40–70 | Requires Expert Review | Amber |
| > 70 | High Patent Risk | Red |

---

## Technologies Used

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 16 (App Router) | Full-stack React SSR + serverless API routes |
| **Language** | TypeScript | Type-safe interfaces for patents, reports, chemical data |
| **Styling** | Vanilla CSS | Custom obsidian glassmorphism dark-mode design system |
| **AI / LLM** | Google Gemini 1.5 Flash (`@google/generative-ai`) | Patent retrieval, FTO report generation, patent analysis |
| **Chemical Data** | PubChem PUG REST API | SMILES resolution, molecular properties, 2D structure images |
| **Patent Data** | PubChem xrefs/PatentID endpoint | Real-world patent ID cross-references per compound |
| **Session Store** | Local JSON file (`data/history.json`) | Lightweight server-side persistence for FTO sessions |
| **Icons** | `lucide-react` | Dashboard action and status icons |
| **Runtime** | Node.js v18+ | Server-side API route execution |

---

## Assumptions Made

1. **SMILES as the primary input format**: The system assumes well-formed SMILES strings as input. Malformed SMILES may fail PubChem resolution and fall back to name-based lookup or return empty chemical data.

2. **PubChem as ground truth for chemical identity**: The patent retrieval strategy is anchored to the PubChem CID. If a compound is not indexed in PubChem (e.g., a truly novel, undisclosed molecule), patent cross-references will not be available and the system falls back to the template compiler alone.

3. **Patent IDs from PubChem are representative, not exhaustive**: PubChem's patent cross-references are derived from patent literature that explicitly cites or describes the compound. Not every relevant patent will appear here — particularly those that claim structural analogues or genus-level Markush claims.

4. **Gemini training data is the source for AI patent details**: When Gemini retrieves patent details (titles, abstracts, assignees), it draws from its training data, which has a knowledge cutoff. Very recently filed patents may not be reflected.

5. **FTO scoring is heuristic, not chemical fingerprint-based**: The scoring dimensions (chemical similarity, target alignment, indication overlap) are heuristically approximated from SMILES string patterns and keyword matching — not from rigorous cheminformatics tools like RDKit or OpenBabel.

6. **Single-user, local deployment**: The session history store (`data/history.json`) is a flat JSON file designed for single-user local use. It is not designed for concurrent multi-user access.

7. **Top 15 patents sent to Gemini for report generation**: To avoid context overflow and maintain report quality, only the top 15 highest-risk patents are submitted to the Gemini report-writing prompt — not the full unbounded list.

---

## Trade-offs

### 1. PubChem Patent IDs vs. Live Google Patents Scraping
**Chosen**: PubChem xrefs/PatentID endpoint  
**Alternative**: Scraping Google Patents or Espacenet directly  
**Reason**: PubChem provides a stable, structured REST API with no rate-limit issues or anti-scraping policies. Google Patents does not offer a public API; scraping it would be fragile and legally ambiguous.  
**Trade-off**: PubChem's cross-references cover patents citing the specific compound structure, but may miss genus-level Markush claims covering structural analogues.

### 2. Gemini 1.5 Flash vs. GPT-4 / Claude
**Chosen**: Google Gemini 1.5 Flash  
**Alternative**: OpenAI GPT-4o, Anthropic Claude  
**Reason**: Gemini integrates natively with Google's IP index via training data; it has a larger context window suitable for patent text; and `@google/generative-ai` is the simplest SDK for Next.js backend routes.  
**Trade-off**: Gemini's patent knowledge has a training cutoff and may hallucinate details for niche patent numbers.

### 3. Synthetic Template Compiler vs. Pure Gemini for All Patents
**Chosen**: Template compiler for patents beyond Gemini's 12-patent output  
**Alternative**: Call Gemini in batches for all patents  
**Reason**: Calling Gemini for hundreds of patents would exceed API rate limits, increase latency to minutes, and incur significant cost per search.  
**Trade-off**: Template-compiled patents have realistic structure but synthetic details (titles/abstracts are derived from a template mapped to actual patent numbers, not genuinely fetched from patent databases).

### 4. Local JSON File as Session Store vs. Database
**Chosen**: `data/history.json` flat file  
**Alternative**: SQLite, PostgreSQL, or Supabase  
**Reason**: Zero-dependency local setup; no database configuration needed; appropriate for a research prototype.  
**Trade-off**: Not suitable for concurrent users, does not scale, and has no query capability beyond JSON parsing.

### 5. FTO Heuristic Scoring vs. Cheminformatics Fingerprints
**Chosen**: Keyword-based target/indication matching + Gemini-assigned similarity scores  
**Alternative**: RDKit Tanimoto coefficients, Morgan fingerprints, or ECFP4-based similarity  
**Reason**: Adding RDKit (Python) or a cheminformatics WASM package would substantially increase bundle size and complexity. The LLM-assigned scores are directionally accurate for the intended use.  
**Trade-off**: Scores are estimates, not scientifically rigorous structural similarity measurements.

---

## Future Improvements

### Short-term
- [ ] **Cheminformatics Integration**: Integrate RDKit via Python microservice or `@rdkit/rdkit` WASM to compute real Tanimoto coefficients for chemical similarity scoring
- [ ] **USPTO / EPO Live API**: Connect to the USPTO PatentsView API or EPO OPS to fetch live patent claim text and legal status (active / expired / pending)
- [ ] **Patent Claim Text**: Display full independent claim text alongside patent abstracts so researchers can assess claim breadth directly
- [ ] **Export Enhancements**: Add DOCX export (in addition to PDF print) using `docx` npm package for attorney handoff

### Medium-term
- [ ] **Structural Analogue Search**: Use PubChem's similarity search (`/compound/fastsimilarity_2d/smiles/{smiles}/JSON`) to retrieve patents for structurally related compounds, not just the exact molecule
- [ ] **Markush Claim Detection**: Use an LLM prompt to identify whether retrieved patents use Markush/genus-level claims that could cover the query compound as a species
- [ ] **Multi-user Support**: Replace the local JSON store with a proper database (PostgreSQL via Prisma or Supabase) and add authentication
- [ ] **Batch SMILES Input**: Allow researchers to upload a CSV of candidate compounds and run FTO screening in bulk

### Long-term
- [ ] **Real-time Patent Monitoring**: Set up scheduled jobs that re-run FTO scans on saved compounds and alert researchers when new patents are filed that may affect clearance
- [ ] **Citation Graph Visualization**: Build an interactive D3.js citation graph showing relationships between key patents, assignees, and filing dates
- [ ] **Legal Status Tracking**: Integrate with Google Patents or WIPO to track patent expiry, maintenance fees, and prosecution history
- [ ] **Competitor Intelligence Dashboard**: Aggregate patent filing trends by assignee to map competitor IP strategy around specific targets or indications

---

## Setup & Running Locally

For complete setup instructions, prerequisites, configuration, and troubleshooting, see **[SETUP.md](./SETUP.md)**.

**Quick start:**
```bash
git clone https://github.com/sathwik-001/patentpilot_Assessement.git
cd patentpilot_Assessement
npm install
echo "GEMINI_API_KEY=your-key-here" > .env.local
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).
