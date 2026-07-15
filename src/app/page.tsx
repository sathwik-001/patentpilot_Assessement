"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export default function LandingPage() {
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handler = () => setScrolled(window.scrollY > 40);
        window.addEventListener("scroll", handler);
        return () => window.removeEventListener("scroll", handler);
    }, []);

    const navItems = [
        { label: "Features", href: "#features" },
        { label: "How It Works", href: "#how-it-works" },
        { label: "FTO Guide", href: "#fto-guide" }
    ];

    return (
        <div style={{
            background: "#050810",
            minHeight: "100vh",
            color: "#e2e8f0",
            fontFamily: "var(--font-body, Inter, sans-serif)",
            overflowX: "hidden"
        }}>
            {/* Navigation Bar */}
            <nav style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                zIndex: 100,
                padding: "0 2rem",
                height: "64px",
                display: "flex",
                alignItems: "center",
                background: scrolled ? "rgba(5,8,16,0.92)" : "transparent",
                backdropFilter: scrolled ? "blur(12px)" : "none",
                borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
                transition: "all 0.3s ease"
            }}>
                {/* Logo — clicks through to workspace */}
                <Link
                    href="/workspace"
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.6rem",
                        textDecoration: "none",
                        flexShrink: 0
                    }}
                >
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                        <circle cx="14" cy="14" r="13" stroke="url(#lg)" strokeWidth="1.5" />
                        <circle cx="14" cy="14" r="7" stroke="url(#lg)" strokeWidth="1.5" strokeDasharray="3 2" />
                        <circle cx="14" cy="14" r="2.5" fill="#6366f1" />
                        <defs>
                            <linearGradient id="lg" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#6366f1" />
                                <stop offset="1" stopColor="#06b6d4" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <span style={{
                        fontWeight: 700,
                        fontSize: "1.1rem",
                        background: "linear-gradient(135deg,#a5b4fc,#67e8f9)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                    }}>
                        PatentPilot
                    </span>
                </Link>

                {/* Spacer to push links to centre */}
                <div style={{ flex: 1 }} />

                {/* Desktop Centre Nav Links */}
                <div className="landing-nav-links">
                    {navItems.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            style={{
                                color: "#94a3b8",
                                fontSize: "0.9rem",
                                textDecoration: "none",
                                transition: "color 0.2s",
                                margin: "0 1rem"
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.color = "#e2e8f0"}
                            onMouseLeave={(e) => e.currentTarget.style.color = "#94a3b8"}
                        >
                            {item.label}
                        </a>
                    ))}
                </div>

                {/* Spacer to push launch button to right */}
                <div style={{ flex: 1 }} />

                {/* Desktop Launch Button (right) */}
                <Link
                    href="/workspace"
                    className="landing-nav-launch"
                    style={{
                        background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                        color: "#fff",
                        padding: "0.5rem 1.25rem",
                        borderRadius: "8px",
                        fontSize: "0.875rem",
                        fontWeight: 600,
                        textDecoration: "none",
                        transition: "opacity 0.2s, transform 0.2s",
                        flexShrink: 0,
                        whiteSpace: "nowrap"
                    }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.85"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1"; (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
                >
                    Launch Workspace →
                </Link>

                {/* Hamburger Toggle (mobile only) */}
                <button
                    className="landing-nav-toggle-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                >
                    {menuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </nav>

            {/* Mobile Dropdown Menu */}
            <div className={`landing-nav-mobile-menu ${menuOpen ? "open" : ""}`}>
                {navItems.map((item) => (
                    <a
                        key={item.label}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        style={{
                            color: "#94a3b8",
                            fontSize: "1rem",
                            textDecoration: "none",
                            padding: "0.5rem 0",
                            borderBottom: "1px solid rgba(255,255,255,0.05)"
                        }}
                    >
                        {item.label}
                    </a>
                ))}
                <Link
                    href="/workspace"
                    onClick={() => setMenuOpen(false)}
                    style={{
                        background: "linear-gradient(135deg, #6366f1, #06b6d4)",
                        color: "#fff",
                        padding: "0.75rem",
                        borderRadius: "8px",
                        fontSize: "0.95rem",
                        fontWeight: 600,
                        textDecoration: "none",
                        textAlign: "center",
                        marginTop: "0.5rem"
                    }}
                >
                    Launch Workspace →
                </Link>
            </div>

            {/* Hero Section */}
            <section style={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "6rem 2rem 4rem",
                position: "relative"
            }}>
                <div style={{
                    position: "absolute",
                    top: "20%",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "700px",
                    height: "400px",
                    background: "radial-gradient(ellipse, rgba(99,102,241,0.15) 0%, transparent 70%)",
                    pointerEvents: "none"
                }} />
                <div style={{
                    position: "absolute",
                    top: "40%",
                    left: "20%",
                    width: "300px",
                    height: "300px",
                    background: "radial-gradient(ellipse, rgba(6,182,212,0.08) 0%, transparent 70%)",
                    pointerEvents: "none"
                }} />

                <div style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.35rem 1rem",
                    borderRadius: "999px",
                    marginBottom: "2rem",
                    background: "rgba(99,102,241,0.12)",
                    border: "1px solid rgba(99,102,241,0.3)",
                    fontSize: "0.8rem",
                    color: "#a5b4fc",
                    fontWeight: 500
                }}>
                    <span style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        background: "#6366f1",
                        boxShadow: "0 0 8px #6366f1",
                        display: "inline-block"
                    }} />
                    AI-Powered Freedom-to-Operate Analysis
                </div>

                <h1 style={{
                    fontSize: "clamp(2.5rem,6vw,4.5rem)",
                    fontWeight: 800,
                    lineHeight: 1.1,
                    marginBottom: "1.5rem",
                    maxWidth: "900px"
                }}>
                    <span style={{
                        background: "linear-gradient(135deg,#e2e8f0 30%,#a5b4fc)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                    }}>
                        Patent Risk Intelligence
                    </span>
                    <br />
                    <span style={{
                        background: "linear-gradient(135deg,#67e8f9,#6366f1)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                    }}>
                        for Drug Discovery
                    </span>
                </h1>

                <p style={{
                    fontSize: "1.2rem",
                    color: "#94a3b8",
                    maxWidth: "620px",
                    lineHeight: 1.7,
                    marginBottom: "2.5rem"
                }}>
                    PatentPilot screens your candidate molecules against global patent databases in seconds — combining PubChem structure resolution with AI-driven FTO analysis to protect your research pipeline.
                </p>

                <div style={{
                    display: "flex",
                    gap: "1rem",
                    flexWrap: "wrap",
                    justifyContent: "center"
                }}>
                    <Link
                        href="/workspace"
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            background: "linear-gradient(135deg,#6366f1,#06b6d4)",
                            color: "#fff",
                            padding: "0.9rem 2rem",
                            borderRadius: "10px",
                            fontSize: "1rem",
                            fontWeight: 700,
                            textDecoration: "none",
                            boxShadow: "0 0 32px rgba(99,102,241,0.4)",
                            transition: "transform 0.2s, box-shadow 0.2s"
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.transform = "translateY(-2px)";
                            e.currentTarget.style.boxShadow = "0 0 48px rgba(99,102,241,0.6)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.transform = "translateY(0)";
                            e.currentTarget.style.boxShadow = "0 0 32px rgba(99,102,241,0.4)";
                        }}
                    >
                        Start Free Analysis →
                    </Link>
                    <a
                        href="#how-it-works"
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.5rem",
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            color: "#e2e8f0",
                            padding: "0.9rem 2rem",
                            borderRadius: "10px",
                            fontSize: "1rem",
                            textDecoration: "none",
                            transition: "background 0.2s"
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.08)"}
                        onMouseLeave={(e) => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                    >
                        See How It Works
                    </a>
                </div>

                <div style={{
                    display: "flex",
                    gap: "3rem",
                    marginTop: "5rem",
                    flexWrap: "wrap",
                    justifyContent: "center"
                }}>
                    {[
                        ["10M+", "Patents Indexed"],
                        ["< 30s", "Time to Analysis"],
                        ["3-Layer", "FTO Scoring"],
                        ["100%", "Audit Trail"]
                    ].map(([val, label]) => (
                        <div key={label} style={{ textAlign: "center" }}>
                            <div style={{
                                fontSize: "1.8rem",
                                fontWeight: 800,
                                background: "linear-gradient(135deg,#a5b4fc,#67e8f9)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent"
                            }}>
                                {val}
                            </div>
                            <div style={{
                                fontSize: "0.8rem",
                                color: "#64748b",
                                marginTop: "0.25rem"
                            }}>
                                {label}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features Section */}
            <section id="features" style={{
                padding: "6rem 2rem",
                maxWidth: "1200px",
                margin: "0 auto"
            }}>
                <div style={{
                    textAlign: "center",
                    marginBottom: "4rem"
                }}>
                    <div style={{
                        fontSize: "0.8rem",
                        color: "#6366f1",
                        textTransform: "uppercase",
                        letterSpacing: "0.12em",
                        fontWeight: 600,
                        marginBottom: "0.75rem"
                    }}>
                        Platform Capabilities
                    </div>
                    <h2 style={{
                        fontSize: "clamp(1.8rem,4vw,3rem)",
                        fontWeight: 700,
                        color: "#e2e8f0"
                    }}>
                        Everything you need for IP clearance
                    </h2>
                    <p style={{
                        color: "#64748b",
                        maxWidth: "500px",
                        margin: "1rem auto 0",
                        lineHeight: 1.7
                    }}>
                        Built for medicinal chemists, biotech startups, and IP teams who need speed without sacrificing accuracy.
                    </p>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))",
                    gap: "1.5rem"
                }}>
                    {[
                        {
                            icon: "🧬",
                            title: "Multi-Format Molecule Input",
                            desc: "Submit SMILES strings, IUPAC names, common drug names (with typos), or molecular formulas like C9H8O4. PubChem resolution handles the rest.",
                            color: "#6366f1"
                        },
                        {
                            icon: "🔬",
                            title: "Live PubChem Integration",
                            desc: "Real-time structural resolution, canonical SMILES, molecular weight, formula, synonyms and 2D structure rendering directly from NCBI PubChem.",
                            color: "#06b6d4"
                        },
                        {
                            icon: "⚖️",
                            title: "3-Axis FTO Scoring",
                            desc: "Weighted Freedom-to-Operate index: 40% chemical similarity + 30% biological target alignment + 30% therapeutic indication overlap.",
                            color: "#10b981"
                        },
                        {
                            icon: "🧭",
                            title: "Focused Patent Review",
                            desc: "Review why each record was retrieved, flag it for legal review, or exclude it with a clear programme-level rationale.",
                            color: "#f59e0b"
                        },
                        {
                            icon: "📋",
                            title: "Attorney-Ready Reports",
                            desc: "Generate structured FTO reports with executive summaries, novelty analysis, manual review flags, and scoring breakdowns — ready to share with legal.",
                            color: "#8b5cf6"
                        },
                        {
                            icon: "🗂️",
                            title: "Research History Vault",
                            desc: "Every search is automatically saved with its full patent set and FTO report. Revisit, compare, and export previous analyses at any time.",
                            color: "#ec4899"
                        }
                    ].map(({ icon, title, desc, color }) => (
                        <div
                            key={title}
                            style={{
                                background: "rgba(255,255,255,0.025)",
                                border: "1px solid rgba(255,255,255,0.07)",
                                borderRadius: "16px",
                                padding: "2rem",
                                transition: "border-color 0.3s, transform 0.3s"
                            }}
                            onMouseEnter={(e) => {
                                const el = e.currentTarget;
                                el.style.borderColor = `${color}44`;
                                el.style.transform = "translateY(-4px)";
                            }}
                            onMouseLeave={(e) => {
                                const el = e.currentTarget;
                                el.style.borderColor = "rgba(255,255,255,0.07)";
                                el.style.transform = "translateY(0)";
                            }}
                        >
                            <div style={{
                                fontSize: "2rem",
                                marginBottom: "1rem"
                            }}>
                                {icon}
                            </div>
                            <h3 style={{
                                fontSize: "1.05rem",
                                fontWeight: 700,
                                color: "#e2e8f0",
                                marginBottom: "0.6rem"
                            }}>
                                {title}
                            </h3>
                            <p style={{
                                fontSize: "0.9rem",
                                color: "#64748b",
                                lineHeight: 1.7
                            }}>
                                {desc}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" style={{
                padding: "6rem 2rem",
                background: "rgba(255,255,255,0.015)",
                borderTop: "1px solid rgba(255,255,255,0.05)",
                borderBottom: "1px solid rgba(255,255,255,0.05)"
            }}>
                <div style={{
                    maxWidth: "900px",
                    margin: "0 auto",
                    textAlign: "center"
                }}>
                    <div style={{
                        fontSize: "0.8rem",
                        color: "#06b6d4",
                        textTransform: "uppercase",
                        letterSpacing: "0.12em",
                        fontWeight: 600,
                        marginBottom: "0.75rem"
                    }}>
                        Simple 4-step workflow
                    </div>
                    <h2 style={{
                        fontSize: "clamp(1.8rem,4vw,3rem)",
                        fontWeight: 700,
                        color: "#e2e8f0",
                        marginBottom: "4rem"
                    }}>
                        FTO analysis in under a minute
                    </h2>
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))",
                        gap: "2rem"
                    }}>
                        {[
                            {
                                step: "01",
                                title: "Submit Molecule",
                                desc: "Enter SMILES, IUPAC name, formula, or drug name. PatentPilot resolves it via PubChem."
                            },
                            {
                                step: "02",
                                title: "AI Patent Search",
                                desc: "Gemini searches real patent databases. Sandbox mode generates heuristic results without a key."
                            },
                            {
                                step: "03",
                                title: "Review & Flag",
                                desc: "Inspect each patent, flag records for manual review, and exclude irrelevant results with a documented rationale."
                            },
                            {
                                step: "04",
                                title: "Generate Report",
                                desc: "Click Generate FTO Report for a structured attorney-quality assessment, ready to export."
                            }
                        ].map(({ step, title, desc }) => (
                            <div key={step} style={{ textAlign: "center" }}>
                                <div style={{
                                    width: "56px",
                                    height: "56px",
                                    borderRadius: "50%",
                                    margin: "0 auto 1rem",
                                    background: "rgba(99,102,241,0.1)",
                                    border: "1px solid rgba(99,102,241,0.3)",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    fontSize: "0.8rem",
                                    fontWeight: 800,
                                    color: "#6366f1",
                                    letterSpacing: "0.05em"
                                }}>
                                    {step}
                                </div>
                                <h3 style={{
                                    fontSize: "1rem",
                                    fontWeight: 700,
                                    color: "#e2e8f0",
                                    marginBottom: "0.5rem"
                                }}>
                                    {title}
                                </h3>
                                <p style={{
                                    fontSize: "0.875rem",
                                    color: "#64748b",
                                    lineHeight: 1.6
                                }}>
                                    {desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FTO Guide Section */}
            <section id="fto-guide" style={{
                padding: "6rem 2rem",
                maxWidth: "1100px",
                margin: "0 auto"
            }}>
                <div style={{
                    textAlign: "center",
                    marginBottom: "4rem"
                }}>
                    <div style={{
                        fontSize: "0.8rem",
                        color: "#10b981",
                        textTransform: "uppercase",
                        letterSpacing: "0.12em",
                        fontWeight: 600,
                        marginBottom: "0.75rem"
                    }}>
                        FTO Explained
                    </div>
                    <h2 style={{
                        fontSize: "clamp(1.8rem,4vw,3rem)",
                        fontWeight: 700,
                        color: "#e2e8f0"
                    }}>
                        What is Freedom-to-Operate?
                    </h2>
                    <p style={{
                        color: "#64748b",
                        maxWidth: "600px",
                        margin: "1rem auto 0",
                        lineHeight: 1.7
                    }}>
                        Before investing in drug development, organisations must ensure the molecule they&apos;re working on doesn&apos;t infringe existing patents.
                    </p>
                </div>

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                    gap: "3rem",
                    alignItems: "start"
                }}>
                    <div>
                        {[
                            {
                                q: "Why does FTO matter?",
                                a: "Developing and commercialising a drug that infringes a valid patent can lead to injunctions, damages, and lost years of investment. An FTO search identifies risks before they become costly litigation."
                            },
                            {
                                q: "What does PatentPilot check?",
                                a: "Chemical structural similarity (how close is your molecule to patented compounds), biological target alignment (do you target the same receptor/enzyme), and indication overlap (same therapeutic area)."
                            },
                            {
                                q: "Is PatentPilot a legal opinion?",
                                a: "No. PatentPilot provides an AI-assisted initial screen. The output is intended to guide prioritisation and should be reviewed by a qualified patent attorney before any business decision."
                            },
                            {
                                q: "What's the FTO Index score?",
                                a: "A weighted composite: 40% chemical similarity + 30% target alignment + 30% indication overlap. Scores above 70% signal high patent risk and require expert review."
                            }
                        ].map(({ q, a }) => (
                            <div
                                key={q}
                                style={{
                                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                                    paddingBottom: "1.5rem",
                                    marginBottom: "1.5rem"
                                }}
                            >
                                <h3 style={{
                                    fontSize: "0.95rem",
                                    fontWeight: 600,
                                    color: "#e2e8f0",
                                    marginBottom: "0.5rem"
                                }}>
                                    {"→ " + q}
                                </h3>
                                <p style={{
                                    fontSize: "0.875rem",
                                    color: "#64748b",
                                    lineHeight: 1.7
                                }}>
                                    {a}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        borderRadius: "20px",
                        padding: "2.5rem"
                    }}>
                        <h3 style={{
                            fontSize: "1.1rem",
                            fontWeight: 700,
                            color: "#e2e8f0",
                            marginBottom: "1.5rem"
                        }}>
                            FTO Risk Tiers
                        </h3>
                        {[
                            {
                                label: "High Patent Risk",
                                color: "#ef4444",
                                bg: "rgba(239,68,68,0.08)",
                                desc: "FTO Index > 70%. Literal claim overlap detected. Legal clearance required before proceeding."
                            },
                            {
                                label: "Requires Expert Review",
                                color: "#f59e0b",
                                bg: "rgba(245,158,11,0.08)",
                                desc: "FTO Index 40–70%. Potential doctrine-of-equivalents overlap. Commission a formal FTO opinion."
                            },
                            {
                                label: "Low Patent Risk",
                                color: "#10b981",
                                bg: "rgba(16,185,129,0.08)",
                                desc: "FTO Index < 40%. Limited structural overlap detected. Document differentiation and proceed."
                            }
                        ].map(({ label, color, bg, desc }) => (
                            <div
                                key={label}
                                style={{
                                    background: bg,
                                    border: `1px solid ${color}33`,
                                    borderRadius: "10px",
                                    padding: "1rem",
                                    marginBottom: "1rem"
                                }}
                            >
                                <div style={{
                                    fontSize: "0.8rem",
                                    fontWeight: 700,
                                    color,
                                    textTransform: "uppercase",
                                    marginBottom: "0.35rem"
                                }}>
                                    {label}
                                </div>
                                <p style={{
                                    fontSize: "0.8rem",
                                    color: "#94a3b8",
                                    lineHeight: 1.6
                                }}>
                                    {desc}
                                </p>
                            </div>
                        ))}

                        <div style={{
                            marginTop: "1.5rem",
                            padding: "1rem",
                            background: "rgba(99,102,241,0.06)",
                            borderRadius: "8px",
                            border: "1px solid rgba(99,102,241,0.15)"
                        }}>
                            <p style={{
                                fontSize: "0.78rem",
                                color: "#94a3b8",
                                lineHeight: 1.6
                            }}>
                                ⚖️ <strong style={{ color: "#e2e8f0" }}>Legal disclaimer:</strong> PatentPilot output is an informational tool for research prioritisation only, not a substitute for professional patent counsel.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer style={{
                padding: "3rem 2rem",
                textAlign: "center",
                borderTop: "1px solid rgba(255,255,255,0.05)"
            }}>
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.6rem",
                    justifyContent: "center",
                    marginBottom: "1rem"
                }}>
                    <span style={{
                        fontWeight: 700,
                        background: "linear-gradient(135deg,#a5b4fc,#67e8f9)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent"
                    }}>
                        PatentPilot
                    </span>
                    <span style={{
                        color: "#1e293b",
                        fontSize: "1.2rem"
                    }}>
                        ·
                    </span>
                    <span style={{
                        fontSize: "0.8rem",
                        color: "#334155"
                    }}>
                        AI-Powered FTO Workspace
                    </span>
                </div>
                <p style={{
                    fontSize: "0.78rem",
                    color: "#1e293b",
                    lineHeight: 1.7
                }}>
                    PatentPilot is an AI-assisted research tool. Results are for informational purposes only and do not constitute legal advice.
                    <br />
                    Always consult a qualified patent attorney before making IP decisions.
                </p>
                <div style={{
                    marginTop: "1.5rem"
                }}>
                    <Link
                        href="/workspace"
                        style={{
                            color: "#6366f1",
                            fontSize: "0.875rem",
                            textDecoration: "none",
                            fontWeight: 600
                        }}
                    >
                        Open Workspace →
                    </Link>
                </div>
            </footer>
        </div>
    );
}
