"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Search, 
  BookOpen, 
  AlertTriangle, 
  FileText, 
  XCircle, 
  Settings, 
  Download, 
  Printer, 
  X, 
  Trash2,
  AlertCircle,
  ShieldCheck,
  FileSpreadsheet
} from "lucide-react";
import { Patent, FTOReport, ChemicalData, SearchQuery } from "@/lib/gemini";

interface HistoryItem {
  id: string;
  timestamp: string;
  query: SearchQuery;
  chemData: ChemicalData;
  patents: Patent[];
  report: FTOReport | null;
}

export default function PatentPilotDashboard() {
  // Key state
  // Key state — initialize to empty string for SSR safety; sync from localStorage on client mount
  const [apiKey, setApiKey] = useState<string>("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [inputKey, setInputKey] = useState("");
  const [isMounted, setIsMounted] = useState(false);

  // Search states
  const [smiles, setSmiles] = useState("");
  const [target, setTarget] = useState("");
  const [indication, setIndication] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Active data states
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [chemData, setChemData] = useState<ChemicalData | null>(null);
  const [patents, setPatents] = useState<Patent[]>([]);
  const [activeTab, setActiveTab] = useState<"all" | "flagged" | "excluded">("all");
  
  // Structure preview and zoom state
  const [isStructureOpen, setIsStructureOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  // Report state
  const [report, setReport] = useState<FTOReport | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // History state
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [imageError, setImageError] = useState(false);



  const fetchHistory = async () => {
    try {
      const res = await fetch("/api/history");
      if (res.ok) {
        const list = await res.json();
        setHistoryList(list);
      }
    } catch (e) {
      console.error("Failed to load history list", e);
    }
  };

  // Load history on mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchHistory();
  }, []);

  // Hydrate apiKey from localStorage on client mount (SSR-safe)
  useEffect(() => {
    const stored = localStorage.getItem("patentpilot_gemini_key") || "";
    setApiKey(stored);
    setInputKey(stored);
    setIsMounted(true);
  }, []);

  // Auto-scroll to FTO Report when generated
  useEffect(() => {
    if (report) {
      const element = document.getElementById("fto-report-section");
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }, [report]);

  // Pre-load preset chemical examples
  const loadExample = (type: "imatinib" | "aspirin" | "remdesivir" | "paracetamol") => {
    if (type === "imatinib") {
      setSmiles("CC1=C(C=C(C=C1)NC(=O)C2=CC=C(C=C2)CN3CCN(CC3)C)NC4=NC=CC(=N4)C5=CN=CC=C5");
      setTarget("BCR-ABL Kinase");
      setIndication("Chronic Myeloid Leukemia (Oncology)");
    } else if (type === "aspirin") {
      setSmiles("CC(=O)OC1=CC=CC=C1C(=O)O");
      setTarget("COX-1 / COX-2 Prostaglandins");
      setIndication("Inflammation, Cardiovascular Pain");
    } else if (type === "remdesivir") {
      setSmiles("CCC(CC)Double-check SMILES: CCC(CC)COC(=O)C(C)NP(=O)(OCC1C(C(C(O1)(C#N)C2=CC=C3N2N=CN=C3O)O)O)OC4=CC=CC=C4");
      // Actually standard remdesivir SMILES is CCC(CC)COC(=O)C(C)NP(=O)(OCC1C(C(C(O1)(C#N)C2=CC=C3N2N=CN=C3O)O)O)OC4=CC=CC=C4
      setSmiles("CCC(CC)COC(=O)C(C)NP(=O)(OCC1C(C(C(O1)(C#N)C2=CC=C3N2N=CN=C3O)O)O)OC4=CC=CC=C4");
      setTarget("RNA-dependent RNA polymerase (RdRp)");
      setIndication("Severe Viral Infection (COVID-19)");
    } else if (type === "paracetamol") {
      setSmiles("CC(=O)NC1=CC=C(O)C=C1");
      setTarget("COX-1 / COX-2 Enzymes");
      setIndication("Pain and Fever (Analgesic)");
    }
  };

  // Submit Search Query
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smiles.trim()) return;

    setIsLoading(true);
    setReport(null);
    setChemData(null);
    setPatents([]);
    setImageError(false);
    
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey
        },
        body: JSON.stringify({ smiles, target, indication })
      });

      if (!res.ok) {
        throw new Error("Retrieve patents query failed.");
      }

      const data = await res.json();
      setChemData(data.chemData);
      setPatents(data.patents);

      // Auto-populate SMILES input with the canonical SMILES returned by PubChem
      if (data.chemData?.smiles) {
        setSmiles(data.chemData.smiles);
      }

      // Auto-fill target & indication by matching against ALL resolved identifiers
      if (data.chemData) {
        const allIdentifiers = [
          data.chemData.iupacName || "",
          data.chemData.smiles || "",
          ...(data.chemData.synonyms || [])
        ].map((s: string) => s.toLowerCase()).join(" ");

        const has = (kw: string) => allIdentifiers.includes(kw);

        if (has("imatinib") || has("gleevec") || has("sti-571") || has("bcr-abl")) {
          if (!target.trim()) setTarget("BCR-ABL Kinase");
          if (!indication.trim()) setIndication("Chronic Myeloid Leukemia (Oncology)");
        } else if (has("acetylsalicylic") || has("aspirin") || has("acetoxybenzoic")) {
          if (!target.trim()) setTarget("COX-1 / COX-2 Prostaglandins");
          if (!indication.trim()) setIndication("Inflammation, Cardiovascular Pain");
        } else if (has("remdesivir") || has("veklury") || has("gs-5734")) {
          if (!target.trim()) setTarget("RNA-dependent RNA polymerase (RdRp)");
          if (!indication.trim()) setIndication("Severe Viral Infection (COVID-19)");
        } else if (has("paracetamol") || has("acetaminophen") || has("apap") || has("tylenol") || has("4-acetamidophenol") || has("hydroxyphenyl)acetamide")) {
          if (!target.trim()) setTarget("COX-1 / COX-2 Enzymes");
          if (!indication.trim()) setIndication("Pain and Fever (Analgesic)");
        }
      }
      
      // Save run directly to History API
      const searchId = `hist_${Date.now()}`;
      setCurrentId(searchId);
      
      const saveRes = await fetch("/api/history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: searchId,
          query: { smiles, target, indication },
          chemData: data.chemData,
          patents: data.patents,
          report: null
        })
      });

      if (saveRes.ok) {
        fetchHistory();
      }

    } catch (e: unknown) {
      const err = e as Error;
      alert(`Search error: ${err.message || "Something went wrong"}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Select item from history sidebar
  const loadHistoryItem = (item: HistoryItem) => {
    setCurrentId(item.id);
    setSmiles(item.query.smiles);
    setTarget(item.query.target || "");
    setIndication(item.query.indication || "");
    setChemData(item.chemData);
    setPatents(item.patents || []);
    setReport(item.report);
    setActiveTab("all");
    setImageError(false);
    
    setIsStructureOpen(false);
    setZoomScale(1);
  };

  // Toggle patent status
  const updatePatentStatus = async (patentId: string, newStatus: "flagged" | "excluded" | "approved" | "pending") => {
    const updated = patents.map(p => {
      if (p.id === patentId) {
        return { ...p, status: newStatus };
      }
      return p;
    });

    setPatents(updated);

    // Save changes to current history item
    if (currentId) {
      try {
        await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: currentId,
            patents: updated,
            report // retain current report state
          })
        });
        fetchHistory();
      } catch (err) {
        console.error("Failed to update status in data", err);
      }
    }
  };

  // Compile full patentability report
  const compileReport = async () => {
    setIsGeneratingReport(true);
    try {
      const res = await fetch("/api/generate-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey
        },
        body: JSON.stringify({
          query: { smiles, target, indication },
          reviewedPatents: patents
        })
      });

      if (!res.ok) throw new Error("Report generation failed.");
      
      const FTOReportData = await res.json();
      setReport(FTOReportData);

      // Save report in history DB
      if (currentId) {
        await fetch("/api/history", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: currentId,
            patents,
            report: FTOReportData
          })
        });
        fetchHistory();
      }
    } catch (e: unknown) {
      const err = e as Error;
      alert(`Report error: ${err.message}`);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  // Delete history item
  const deleteHistory = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this search run?")) return;

    try {
      const res = await fetch(`/api/history?id=${id}`, {
        method: "DELETE"
      });

      if (res.ok) {
        fetchHistory();
        if (currentId === id) {
          setCurrentId(null);
          setChemData(null);
          setPatents([]);
          setReport(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all history
  const purgeAllHistory = async () => {
    if (!confirm("Clear all search history? This cannot be undone.")) return;
    try {
      const res = await fetch("/api/history", { method: "DELETE" });
      if (res.ok) {
        setHistoryList([]);
        setCurrentId(null);
        setChemData(null);
        setPatents([]);
        setReport(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings key
  const saveSettings = () => {
    localStorage.setItem("patentpilot_gemini_key", inputKey.trim());
    setApiKey(inputKey.trim());
    setIsSettingsOpen(false);
  };

  // Download Report as Markdown
  const downloadMarkdownReport = () => {
    if (!report) return;

    const markdownText = `# Patents Freedom-To-Operate (FTO) Review Report
**Date compiled**: ${new Date().toLocaleDateString()}
**Compound SMILES**: \`${smiles}\`
**Intended Target**: ${target || "Unspecified"}
**Intended Indication**: ${indication || "Unspecified"}

---

## 1. Executive Summary
${report.executiveSummary}

## 2. Overall Patentability Recommendation
**Recommendation Status**: **${report.overallRecommendation.toUpperCase()}**

### Scoring Index Metrics:
- Average Chemical Similarity: ${report.scoringBreakdown.averageSimilarity}%
- Highest-Risk Intersecting Patent: ${report.scoringBreakdown.highestRiskPatent.patentNumber} (Relevance: ${report.scoringBreakdown.highestRiskPatent.score}%)

### Rationale:
${report.recommendationExplanation}

---

## 3. Key Similar Patents
${report.keySimilarPatents.map((p, idx) => `
### ${idx + 1}. Patent ${p.patentNumber}: "${p.title}"
- Risk Level: ${p.risk}
- Combined Relevance Score: ${p.score}%`).join("\n")}

---

## 4. Patents Flagged for Expert Manual Review
${report.manualReviewRequired.length === 0 
  ? "No patents flagged for manual review." 
  : report.manualReviewRequired.map(p => `
### Patent ${p.patentNumber}: "${p.title}"
- **Reasoning**: ${p.reasoning}`).join("\n")}

---

## 5. Potential Novelty Concerns and Core Scaffolds
${report.noveltyConcerns}

*Disclaimer: This report represents an AI-assisted initial screen and is not a binding legal opinion. Consult with a qualified patent attorney.*`;

    const blob = new Blob([markdownText], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `FTO_Report_${target.replace(/[\s\W]+/g, "_") || "Compound"}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter list of patents by active tab
  const getFilteredPatents = () => {
    if (activeTab === "flagged") {
      return patents.filter(p => p.status === "flagged");
    }
    if (activeTab === "excluded") {
      return patents.filter(p => p.status === "excluded");
    }
    return patents.filter(p => p.status !== "excluded");
  };

  const getScoreColorClass = (score: number) => {
    if (score > 70) return "high";
    if (score >= 40) return "review";
    return "low";
  };



  return (
    <div className="app-container">
      {/* 1. History Left Sidebar */}
      <aside className="sidebar">
        <Link href="/" className="sidebar-header" style={{ textDecoration: "none", cursor: "pointer" }}>
          <div className="logo-icon">
            <ShieldCheck size={18} />
          </div>
          <span className="logo-text">PatentPilot</span>
        </Link>

        <div className="history-section">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <span className="section-title">Analysis History</span>
            {historyList.length > 0 && (
              <button 
                onClick={purgeAllHistory}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", display: "flex", alignItems: "center" }}
                title="Clear all history"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
          
          {historyList.length === 0 ? (
            <div style={{ padding: "1rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.8rem" }}>
              No history found. Complete a search to save history logs.
            </div>
          ) : (
            <div className="history-list">
              {historyList.map(item => {
                const maxRisk = item.report 
                  ? item.report.overallRecommendation 
                  : (item.patents.length > 0 
                     ? (Math.max(...item.patents.map(p => p.relevanceScore)) > 70 ? "High Patent Risk" : "Requires Expert Review") 
                     : "Low Patent Risk");

                const badgeRiskClass = maxRisk === "High Patent Risk" 
                  ? "high" 
                  : (maxRisk === "Requires Expert Review" ? "review" : "low");

                return (
                  <div key={item.id} style={{ position: "relative", width: "100%" }} className="history-item-container">
                    <button 
                      className={`history-item ${currentId === item.id ? "active" : ""}`}
                      onClick={() => loadHistoryItem(item)}
                      style={{ paddingRight: "2.25rem" }}
                    >
                      <div className="history-title">{item.query.target || item.chemData?.iupacName || "Compound"}</div>
                      <div className="history-subtitle">{item.query.smiles}</div>
                      <div className="history-meta">
                        <span className="history-date">
                          {new Date(item.timestamp).toLocaleDateString(undefined, {month: "short", day: "numeric"})}
                        </span>
                        <span className={`badge-risk ${badgeRiskClass}`}>
                          {maxRisk === "High Patent Risk" ? "High Risk" : (maxRisk === "Requires Expert Review" ? "Review" : "Low Risk")}
                        </span>
                      </div>
                    </button>
                    <button 
                      onClick={(e) => deleteHistory(item.id, e)}
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "transparent",
                        border: "none",
                        color: "var(--text-muted)",
                        cursor: "pointer",
                        opacity: 0.5,
                        padding: "0.25rem",
                        borderRadius: "4px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        transition: "opacity 0.2s, background-color 0.2s, color 0.2s"
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.opacity = "1";
                        e.currentTarget.style.color = "var(--color-danger)";
                        e.currentTarget.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.opacity = "0.5";
                        e.currentTarget.style.color = "var(--text-muted)";
                        e.currentTarget.style.backgroundColor = "transparent";
                      }}
                      title="Delete search run"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <button className="btn-settings" onClick={() => setIsSettingsOpen(true)}>
            <Settings size={14} />
            <span>LLM Configurations</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Workspace */}
      <main className="main-workspace">
        <header className="top-bar">
          <h1 className="top-bar-title">FTO Molecule Assessment Workspace</h1>
          
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            {isMounted && (!apiKey ? (
              <div className="sandbox-banner">
                <AlertCircle className="sandbox-icon" size={12} />
                <span>Simulation mode (Keyless)</span>
              </div>
            ) : (
              <div className="sandbox-banner" style={{ background: "rgba(16, 185, 129, 0.08)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "var(--color-success)" }}>
                <ShieldCheck className="sandbox-icon" size={12} />
                <span>LLM Live Connection</span>
              </div>
            ))}
          </div>
        </header>

        <div className="workspace-scrollable">
          {/* A. Submission Form */}
          <section className="glass-card form-card">
            <div className="glass-card-title">
              <Search size={16} color="var(--color-accent)" />
              <span>Submit Molecular Candidate</span>
            </div>
            
            <form onSubmit={handleSearch}>
              <div className="form-grid">
                <div className="input-container">
                  <label className="input-label">Molecule — SMILES, IUPAC Name, Formula, or Common Name *</label>
                  <input 
                    type="text" 
                    className="input-field mono" 
                    placeholder="e.g. Aspirin · C9H8O4 · CC(=O)OC1=CC=CC=C1C(=O)O · 2-acetyloxybenzoic acid"
                    value={smiles}
                    onChange={(e) => setSmiles(e.target.value)}
                    required
                  />
                </div>
                
                <div className="input-container">
                  <label className="input-label">Biological Target (Optional)</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. EGFR, HER2, Kinase"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                  />
                </div>

                <div className="input-container">
                  <label className="input-label">Therapeutic Indication (Optional)</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    placeholder="e.g. Oncology, Pain"
                    value={indication}
                    onChange={(e) => setIndication(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem" }}>
                <div className="example-actions">
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Templates:</span>
                  <button type="button" className="example-btn" onClick={() => loadExample("imatinib")}>Imatinib</button>
                  <button type="button" className="example-btn" onClick={() => loadExample("remdesivir")}>Remdesivir</button>
                  <button type="button" className="example-btn" onClick={() => loadExample("aspirin")}>Aspirin</button>
                  <button type="button" className="example-btn" onClick={() => loadExample("paracetamol")}>Paracetamol</button>
                </div>
                
                <button type="submit" className="btn-primary" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <div className="loading-spinner" style={{ width: "14px", height: "14px", borderWidth: "2px" }} />
                      <span>Retrieving...</span>
                    </>
                  ) : (
                    <>
                      <Search size={14} />
                      <span>Run Discovery Screen</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* B. Loading Spinner state */}
          {isLoading && (
            <div className="loading-container glass-card animate-fade">
              <div className="loading-spinner" />
              <div className="empty-state-title" style={{ marginTop: "1rem" }}>Retrieving Intellectual Property Landscapes</div>
              <p className="empty-state-p">
                Querying PubChem structural records, fetching similarity values, and compiling targeted patent databases...
              </p>
            </div>
          )}

          {/* C. Results View section */}
          {!isLoading && chemData && (
            <div className="animate-fade" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
              {/* Molecule characteristic display details */}
              <section className="glass-card detail-grid">
                <div className="chem-preview-card">
                  <div className="chem-image-frame">
                    {imageError ? (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", padding: "1rem" }}>
                        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="28" cy="28" r="27" stroke="rgba(99,102,241,0.3)" strokeWidth="1.5"/>
                          <circle cx="28" cy="28" r="14" stroke="rgba(99,102,241,0.5)" strokeWidth="1.5" strokeDasharray="4 3"/>
                          <circle cx="28" cy="28" r="3" fill="rgba(99,102,241,0.8)"/>
                          <line x1="28" y1="14" x2="28" y2="8" stroke="rgba(99,102,241,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                          <line x1="40" y1="22" x2="45" y2="19" stroke="rgba(99,102,241,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                          <line x1="40" y1="34" x2="45" y2="37" stroke="rgba(99,102,241,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                          <line x1="28" y1="42" x2="28" y2="48" stroke="rgba(99,102,241,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                          <line x1="16" y1="34" x2="11" y2="37" stroke="rgba(99,102,241,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                          <line x1="16" y1="22" x2="11" y2="19" stroke="rgba(99,102,241,0.6)" strokeWidth="1.5" strokeLinecap="round"/>
                        </svg>
                        <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", textAlign: "center" }}>Structure unavailable<br/>for this compound</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="chem-image-zoom"
                        onClick={() => {
                          setZoomScale(1);
                          setIsStructureOpen(true);
                        }}
                        aria-label="Open enlarged 2D molecular structure"
                        title="Click to enlarge structure"
                      >
                        <img 
                          src={chemData.imageUrl} 
                          alt="Molecular Structure" 
                          className="chem-image"
                          onError={() => {
                            // Try formula-based fallback URL, then show placeholder
                            if (chemData.formula && chemData.formula !== "Unknown") {
                              const img = document.querySelector(".chem-image") as HTMLImageElement;
                              if (img && !img.dataset.triedFormula) {
                                img.dataset.triedFormula = "1";
                                img.src = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/formula/${encodeURIComponent(chemData.formula)}/PNG`;
                                return;
                              }
                            }
                            setImageError(true);
                          }}
                        />
                        <span className="chem-image-zoom-hint">Click to enlarge</span>
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
                    PubChem 2D Structure Render
                  </div>
                </div>

                <div className="chem-properties">
                  <h3 className="glass-card-title" style={{ marginBottom: "0.5rem" }}>
                    <BookOpen size={16} color="var(--color-accent)" />
                    <span>Chemical Characterization</span>
                  </h3>
                  
                  <div className="prop-pill-grid">
                    <div className="prop-pill">
                      <div className="prop-pill-label">IUPAC Nomenclature</div>
                      <div className="prop-pill-value" title={chemData.iupacName}>{chemData.iupacName}</div>
                    </div>
                    <div className="prop-pill">
                      <div className="prop-pill-label">Molecular Formula</div>
                      <div className="prop-pill-value">{chemData.formula}</div>
                    </div>
                    <div className="prop-pill">
                      <div className="prop-pill-label">Molecular Weight</div>
                      <div className="prop-pill-value">{chemData.weight} g/mol</div>
                    </div>
                    <div className="prop-pill">
                      <div className="prop-pill-label">SMILES String</div>
                      <div className="prop-pill-value" style={{ fontFamily: "monospace", fontSize: "0.78rem" }} title={chemData.smiles}>
                        {chemData.smiles}
                      </div>
                    </div>
                  </div>

                  {chemData.synonyms && chemData.synonyms.length > 0 && (
                    <div className="prop-synonyms">
                      <div className="prop-pill-label">Identified Synonyms</div>
                      <div className="synonym-list">
                        {chemData.synonyms.map((syn, idx) => (
                          <span key={idx} className="synonym-badge">{syn}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Patent Workspace Review Grid */}
              <section className="glass-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 className="glass-card-title" style={{ margin: 0 }}>
                    <FileSpreadsheet size={16} color="var(--color-accent)" />
                    <span>Patent Discovery Review Workspace</span>
                  </h3>
                  
                  {patents.length > 0 && !report && (
                    <button className="btn-primary" onClick={compileReport} disabled={isGeneratingReport}>
                      {isGeneratingReport ? (
                        <>
                          <div className="loading-spinner" style={{ width: "12px", height: "12px", borderWidth: "2px" }} />
                          <span>Compiling Report...</span>
                        </>
                      ) : (
                        <>
                          <FileText size={14} />
                          <span>Generate FTO Report</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="workspace-tabs">
                  <button 
                    className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
                    onClick={() => setActiveTab("all")}
                  >
                    <span>All Identified</span>
                    <span className="tab-badge">{patents.filter(p => p.status !== "excluded").length}</span>
                  </button>
                  
                  <button 
                    className={`tab-btn ${activeTab === "flagged" ? "active" : ""}`}
                    onClick={() => setActiveTab("flagged")}
                  >
                    <span>Flagged for Review</span>
                    <span className="tab-badge">{patents.filter(p => p.status === "flagged").length}</span>
                  </button>

                  <button 
                    className={`tab-btn ${activeTab === "excluded" ? "active" : ""}`}
                    onClick={() => setActiveTab("excluded")}
                  >
                    <span>Excluded</span>
                    <span className="tab-badge">{patents.filter(p => p.status === "excluded").length}</span>
                  </button>
                </div>

                {getFilteredPatents().length === 0 ? (
                  <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
                    No patents matches the criteria in this filter tab.
                  </div>
                ) : (
                  <div className="patent-grid">
                    {getFilteredPatents().map(pat => {
                      const colorClass = getScoreColorClass(pat.relevanceScore);
                      
                      return (
                        <div key={pat.id} className="patent-card animate-fade">
                          <div className="patent-card-header">
                            <div className="p-number-row">
                              <span className="p-num">{pat.patentNumber}</span>
                              <span className="p-assignee">{pat.assignee}</span>
                              <span className="p-date">• {pat.publicationDate}</span>
                            </div>
                            
                            <div className="score-display">
                              <div className={`relevance-score-badge ${colorClass}`}>
                                <span style={{ fontSize: "0.65rem", fontWeight: "normal", color: "var(--text-muted)", marginRight: "0.25rem" }}>FTO Index:</span>
                                <span>{pat.relevanceScore}%</span>
                              </div>
                              <div className="score-details-pop">
                                <div className="score-detail-item">Chem: <span>{pat.chemicalSimilarity}%</span></div>
                                <div className="score-detail-item">Target: <span>{pat.targetAlignment}%</span></div>
                                <div className="score-detail-item">Ind: <span>{pat.indicationOverlap}%</span></div>
                              </div>
                            </div>
                          </div>

                          <div className="patent-body">
                            <h4 className="p-title">{pat.title}</h4>
                            <p className="p-abstract">{pat.abstract}</p>
                          </div>

                          <div className="patent-actions-row">
                            <div className="left-patent-actions">
                              <button 
                                className={`btn-patent-act ${pat.status === "flagged" ? "active-flag" : ""}`}
                                onClick={() => updatePatentStatus(
                                  pat.id, 
                                  pat.status === "flagged" ? "approved" : "flagged"
                                )}
                              >
                                <AlertTriangle size={12} />
                                <span>{pat.status === "flagged" ? "Flagged for Manual Review" : "Flag for Review"}</span>
                              </button>

                              <button 
                                className={`btn-patent-act ${pat.status === "excluded" ? "active-exclude" : ""}`}
                                onClick={() => updatePatentStatus(
                                  pat.id, 
                                  pat.status === "excluded" ? "approved" : "excluded"
                                )}
                              >
                                <XCircle size={12} />
                                <span>{pat.status === "excluded" ? "Excluded" : "Exclude Patent"}</span>
                              </button>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* D. Structured Patentability Report */}
              {report && (
                <section id="fto-report-section" className="glass-card report-card animate-fade">
                  {/* PRINT SCREEN DUMMY HEADER */}
                  <div className="print-only-header">
                    <div className="print-header-logo">PatentPilot - Freedom-To-Operate Assessment</div>
                    <div style={{ fontSize: "9pt", color: "#666", marginTop: "4px" }}>
                      Generated: {new Date().toLocaleDateString()} | Workspace: Centella AI Therapeutics
                    </div>
                  </div>

                  <div className="report-header-group">
                    <div>
                      <h3 className="glass-card-title" style={{ margin: 0 }}>
                        <FileText size={18} color="var(--color-accent)" />
                        <span>FTO Structured Patentability Assessment Report</span>
                      </h3>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "2px" }}>
                        Analyzed: {smiles.substring(0, 30)}... | Target: {target || "All Kinase"}
                      </div>
                    </div>

                    <div className="rec-dial-container">
                      <div className="relevance-label">Risk Rating:</div>
                      <div className={`rec-dial ${
                        report.overallRecommendation === "Low Patent Risk" 
                          ? "low-risk" 
                          : (report.overallRecommendation === "Requires Expert Review" ? "review-risk" : "high-risk")
                      }`}>
                        {report.overallRecommendation}
                      </div>
                    </div>
                  </div>

                  <div className="report-content-body">
                    <div className="report-subsection">
                      <h4 className="report-sub-title">1. Executive Summary</h4>
                      <p className="report-para">{report.executiveSummary}</p>
                    </div>

                    <div className="report-subsection">
                      <h4 className="report-sub-title">2. Recommendation Rationale</h4>
                      <p className="report-para">{report.recommendationExplanation}</p>
                    </div>

                    <div className="report-subsection">
                      <h4 className="report-sub-title">3. Structural Novelty & Claim Risk Profile</h4>
                      <p className="report-para">{report.noveltyConcerns}</p>
                    </div>

                    {report.manualReviewRequired && report.manualReviewRequired.length > 0 && (
                      <div className="report-subsection">
                        <h4 className="report-sub-title">4. Patents Requiring Expert Manual Clearance</h4>
                        <div className="nested-item-list">
                          {report.manualReviewRequired.map((p, idx) => (
                            <div key={idx} className="nested-row-item warn-item">
                              <div className="nested-row-item-header">
                                <span style={{ color: "#f59e0b" }}>{p.patentNumber}</span>
                                <span style={{ color: "var(--text-secondary)" }}>{p.title}</span>
                              </div>
                              <p className="nested-row-item-text">
                                <strong>Clearance Alert:</strong> {p.reasoning}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="report-subsection">
                      <h4 className="report-sub-title">5. Core Intersecting Litigations Table</h4>
                      <div className="nested-item-list">
                        {report.keySimilarPatents.map((p, idx) => (
                          <div key={idx} className={`nested-row-item ${p.risk === "High Risk" ? "risk-item" : (p.risk === "Moderate Risk" ? "warn-item" : "")}`}>
                            <div className="nested-row-item-header">
                              <span style={{ color: "#60a5fa" }}>{p.patentNumber}</span>
                              <span style={{ color: "var(--text-secondary)" }}>{p.title}</span>
                              <span className={`badge-risk ${p.risk === "High Risk" ? "high" : (p.risk === "Moderate Risk" ? "review" : "low")}`}>
                                {p.risk} ({p.score}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "2rem", borderTop: "1px solid var(--border-light)", paddingTop: "1rem" }}>
                    <div className="report-actions">
                      <button className="btn-secondary" onClick={downloadMarkdownReport}>
                        <Download size={12} />
                        <span>Export Markdown (.md)</span>
                      </button>
                      <button className="btn-secondary" onClick={() => window.print()}>
                        <Printer size={12} />
                        <span>Print Assessment PDF</span>
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* E. Empty State screen */}
          {!isLoading && !chemData && (
            <div className="empty-state glass-card animate-fade">
              <div className="empty-state-graphic">
                <ShieldCheck size={32} />
              </div>
              <h2 className="empty-state-title">PatentPilot Workspace</h2>
              <p className="empty-state-p">
                Submit a chemical candidate compound SMILES, targeted biological pathway receptor, and target indications to retrieve patents and compute Freedom-to-Operate risks.
              </p>
              
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
                <button className="btn-primary" onClick={() => loadExample("imatinib")}>
                  Load Imatinib Example
                </button>
                <button className="btn-secondary" onClick={() => setIsSettingsOpen(true)}>
                  Configure API Keys
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 3. Enlarged 2D structure preview */}
      {isStructureOpen && chemData && !imageError && (
        <div className="structure-modal-overlay" onClick={() => {
          setIsStructureOpen(false);
          setZoomScale(1);
        }}>
          <div className="structure-modal animate-fade" role="dialog" aria-modal="true" aria-label="Enlarged 2D molecular structure" onClick={(e) => e.stopPropagation()}>
            <div className="structure-modal-header" style={{ marginBottom: "1.25rem" }}>
              <div>
                <span className="p-num">2D Molecular Structure</span>
                <h3 style={{ fontSize: "1rem", color: "var(--text-primary)", marginTop: "0.25rem" }}>{chemData.iupacName}</h3>
              </div>
              
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                <div style={{ display: "flex", background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-light)", borderRadius: "6px", overflow: "hidden" }}>
                  <button 
                    onClick={() => setZoomScale(prev => Math.max(0.5, prev - 0.25))}
                    style={{ background: "transparent", border: "none", color: "var(--text-primary)", cursor: "pointer", padding: "0.35rem 0.6rem", display: "flex", alignItems: "center", fontSize: "0.9rem", fontWeight: "bold" }}
                    title="Zoom Out"
                  >
                    -
                  </button>
                  <span style={{ fontSize: "0.75rem", display: "flex", alignItems: "center", padding: "0 0.5rem", borderLeft: "1px solid var(--border-light)", borderRight: "1px solid var(--border-light)", color: "var(--text-secondary)", minWidth: "45px", justifyContent: "center" }}>
                    {Math.round(zoomScale * 100)}%
                  </span>
                  <button 
                    onClick={() => setZoomScale(prev => Math.min(3, prev + 0.25))}
                    style={{ background: "transparent", border: "none", color: "var(--text-primary)", cursor: "pointer", padding: "0.35rem 0.6rem", display: "flex", alignItems: "center", fontSize: "0.9rem", fontWeight: "bold" }}
                    title="Zoom In"
                  >
                    +
                  </button>
                </div>
                <button 
                  onClick={() => setZoomScale(1)}
                  style={{ background: "rgba(255,255,255,0.04)", border: "1px solid var(--border-light)", color: "var(--text-primary)", cursor: "pointer", padding: "0.35rem 0.6rem", borderRadius: "6px", fontSize: "0.75rem" }}
                  title="Reset Zoom"
                >
                  Reset
                </button>
                
                <button className="btn-close-drawer" onClick={() => {
                  setIsStructureOpen(false);
                  setZoomScale(1);
                }} aria-label="Close enlarged structure">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div style={{ 
              overflow: "auto", 
              width: "100%", 
              maxHeight: "500px", 
              background: "#fff", 
              borderRadius: "8px", 
              border: "1px solid var(--border-light)",
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center",
              padding: "2rem"
            }}>
              <img 
                src={chemData.imageUrl} 
                alt={`2D structure of ${chemData.iupacName}`} 
                style={{ 
                  width: `${350 * zoomScale}px`, 
                  height: `${350 * zoomScale}px`, 
                  objectFit: "contain",
                  transition: "width 0.15s ease, height 0.15s ease",
                  display: "block"
                }}
              />
            </div>
            <p className="structure-modal-caption">{chemData.formula} · {chemData.weight} g/mol</p>
          </div>
        </div>
      )}

      {/* 4. Settings Configuration Modal Box */}
      {isSettingsOpen && (
        <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="glass-card-title" style={{ margin: 0 }}>
                <Settings size={16} color="var(--color-accent)" />
                <span>LLM Engine Configurations</span>
              </h3>
              <button className="btn-close-drawer" onClick={() => setIsSettingsOpen(false)}>
                <X size={16} />
              </button>
            </div>
            
            <div className="modal-body">
              <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", lineHeight: "1.45" }}>
                Connecting a Google Gemini API key unlocks live structural and semantic patent searches for any input SMILES format. 
                If left empty, PatentPilot will rely on a built-in pre-seeded chemical dictionary and procedural text heuristics (Sandbox Mode).
              </p>

              <div className="input-container" style={{ marginTop: "0.5rem" }}>
                <label className="input-label">Gemini API Key</label>
                <input 
                  type="password" 
                  className="input-field" 
                  placeholder={apiKey ? "••••••••••••••••••••••••" : "Paste your Gemini API key here"}
                  value={inputKey}
                  onChange={(e) => setInputKey(e.target.value)}
                />
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setIsSettingsOpen(false)}>
                Cancel
              </button>
              <button className="btn-primary" onClick={saveSettings}>
                Save Configurations
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}
