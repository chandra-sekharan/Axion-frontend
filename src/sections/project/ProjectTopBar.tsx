"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Code2, Download, Eye, Mail, Share2, X } from "lucide-react";
import { useProjectStore } from "@/store/useProjectStore";

export type WorkspaceView = "code" | "preview";

interface ProjectTopBarProps {
  projectId?: string;
  projectName?: string;
  workspaceView: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
}

const ProjectTopBar: React.FC<ProjectTopBarProps> = ({ projectId,  projectName, workspaceView, onViewChange }) => {
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);

  const { downloadProject, shareProject } = useProjectStore();

  const handleShareSubmit = async () => {
    const trimmedEmail = shareEmail.trim();

    if (!projectId || !trimmedEmail || isSharing) {
      return;
    }

    setIsSharing(true);
    setShareFeedback(null);

    const result = await shareProject(projectId, trimmedEmail);

    setShareFeedback(result.message);
    setIsSharing(false);

    if (result.success) {
      setShareEmail("");
    }
  };

  
  return (
    <>
      <div className="flex h-11 shrink-0 overflow-hidden rounded-[15px] border border-[#28282A] bg-[#0f1013]">
        <div className="flex w-[28%] items-center gap-2 border-r border-[#28282A] bg-[#111114] px-4">
          <Image src="/logo.png" alt="Axion" width={20} height={20} className="h-5 w-5 rounded-sm" />
          <p className="font-primary text-[1rem] font-semibold text-white">Axion</p>
          <span className="text-sm font-medium text-[#7f8694]">/</span>
          <p className="truncate text-sm font-medium text-[#d7dbe4]">{projectName || "Untitled Project"}</p>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-between bg-[#111114] px-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-[10px] border border-[#2b2d34] bg-[#15161b] p-1">
              <button
                type="button"
                onClick={() => onViewChange("code")}
                className={`flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[11px] font-medium transition ${
                  workspaceView === "code"
                    ? "bg-[#23252d] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
                    : "text-white/55 hover:bg-white/[0.03] hover:text-white/82"
                }`}
              >
                <Code2 size={14} />
                <span>Code</span>
              </button>

              <button
                type="button"
                onClick={() => onViewChange("preview")}
                className={`flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[11px] font-medium transition ${
                  workspaceView === "preview"
                    ? "bg-[#23252d] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]"
                    : "text-white/55 hover:bg-white/[0.03] hover:text-white/82"
                }`}
              >
                <Eye size={14} />
                <span>Preview</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadProject(projectId!)}
              className="flex items-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-[11px] font-medium text-white/55 transition hover:border-[#2b2d34] hover:bg-white/[0.03] hover:text-white/82"
            >
              <Download size={14} />
              <span>Download</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsShareModalOpen(true);
                setShareFeedback(null);
              }}
              className="flex items-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-[11px] font-medium text-white/55 transition hover:border-[#2b2d34] hover:bg-white/[0.03] hover:text-white/82"
            >
              <Share2 size={14} />
              <span>Share</span>
            </button>
          </div>
        </div>
      </div>

      {isShareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ background: "rgba(0,0,0,0.72)", backdropFilter: "blur(18px)" }}
        >
          {/* Backdrop click to close */}
          <div className="absolute inset-0" onClick={() => setIsShareModalOpen(false)} />

          <div
            className="relative w-full max-w-[400px] overflow-hidden"
            style={{
              borderRadius: "20px",
              background: "linear-gradient(160deg, #1c1f2a 0%, #14161f 60%, #0f1118 100%)",
              border: "1px solid rgba(255,255,255,0.10)",
              boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(255,255,255,0.06), inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            {/* Subtle top glow */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-40"
              style={{
                background: "radial-gradient(ellipse 60% 40% at 50% 0%, rgba(139,92,246,0.12) 0%, transparent 100%)",
              }}
            />

            <div className="relative p-6">
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center"
                    style={{
                      borderRadius: "12px",
                      background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                      boxShadow: "0 4px 14px rgba(124,58,237,0.35), inset 0 1px 0 rgba(255,255,255,0.15)",
                    }}
                  >
                    <Share2 size={15} color="#fff" />
                  </span>
                  <div>
                    <p style={{ fontSize: "15px", fontWeight: 600, color: "#f0f1f5", letterSpacing: "-0.01em", lineHeight: "1.3" }}>
                      Share project
                    </p>
                    <p style={{ marginTop: "2px", fontSize: "12px", color: "rgba(180,185,200,0.75)", lineHeight: "1.5" }}>
                      Invite a collaborator via email
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  aria-label="Close share modal"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "30px",
                    height: "30px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.10)",
                    background: "rgba(255,255,255,0.05)",
                    color: "rgba(200,205,215,0.8)",
                    cursor: "pointer",
                    flexShrink: 0,
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.10)";
                    (e.currentTarget as HTMLButtonElement).style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.05)";
                    (e.currentTarget as HTMLButtonElement).style.color = "rgba(200,205,215,0.8)";
                  }}
                >
                  <X size={14} />
                </button>
              </div>

              {/* Divider */}
              <div style={{ margin: "20px 0 18px", height: "1px", background: "rgba(255,255,255,0.07)" }} />

              {/* Email input row */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "6px 6px 6px 14px",
                  borderRadius: "14px",
                  border: "1px solid rgba(255,255,255,0.10)",
                  background: "rgba(255,255,255,0.04)",
                  boxShadow: "inset 0 1px 2px rgba(0,0,0,0.25)",
                }}
              >
                <Mail size={14} color="rgba(160,165,185,0.7)" style={{ flexShrink: 0 }} />
                <input
                  type="email"
                  value={shareEmail}
                  onChange={(event) => setShareEmail(event.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleShareSubmit()}
                  placeholder="colleague@company.com"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    height: "36px",
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    fontSize: "13px",
                    color: "#e8eaf0",
                  }}
                />
                <button
                  type="button"
                  onClick={handleShareSubmit}
                  disabled={!shareEmail.trim() || isSharing}
                  style={{
                    flexShrink: 0,
                    height: "36px",
                    padding: "0 18px",
                    borderRadius: "10px",
                    border: "1px solid rgba(139,92,246,0.5)",
                    background: shareEmail.trim() && !isSharing
                      ? "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)"
                      : "rgba(255,255,255,0.06)",
                    color: shareEmail.trim() && !isSharing ? "#fff" : "rgba(180,185,200,0.45)",
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: !shareEmail.trim() || isSharing ? "not-allowed" : "pointer",
                    boxShadow: shareEmail.trim() && !isSharing ? "0 4px 14px rgba(124,58,237,0.3)" : "none",
                    transition: "all 0.15s ease",
                    whiteSpace: "nowrap",
                  }}
                >
                  {isSharing ? "Sending..." : "Invite"}
                </button>
              </div>

              {/* Feedback */}
              {shareFeedback && (
                <p
                  style={{
                    marginTop: "12px",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    fontSize: "12px",
                    lineHeight: "1.5",
                    color: shareFeedback.toLowerCase().includes("error") || shareFeedback.toLowerCase().includes("fail")
                      ? "#f87171"
                      : "#86efac",
                    background: shareFeedback.toLowerCase().includes("error") || shareFeedback.toLowerCase().includes("fail")
                      ? "rgba(239,68,68,0.08)"
                      : "rgba(134,239,172,0.08)",
                    border: `1px solid ${
                      shareFeedback.toLowerCase().includes("error") || shareFeedback.toLowerCase().includes("fail")
                        ? "rgba(239,68,68,0.18)"
                        : "rgba(134,239,172,0.18)"
                    }`,
                  }}
                >
                  {shareFeedback}
                </p>
              )}

              {/* Footer */}
              <div style={{ marginTop: "18px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <p style={{ fontSize: "11px", color: "rgba(140,145,165,0.6)" }}>
                  They&apos;ll receive an email invitation
                </p>
                <button
                  type="button"
                  onClick={() => setIsShareModalOpen(false)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    border: "1px solid rgba(255,255,255,0.09)",
                    background: "transparent",
                    color: "rgba(180,185,200,0.7)",
                    fontSize: "12px",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.06)";
                    (e.currentTarget as HTMLButtonElement).style.color = "rgba(220,225,235,0.9)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    (e.currentTarget as HTMLButtonElement).style.color = "rgba(180,185,200,0.7)";
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ProjectTopBar;
