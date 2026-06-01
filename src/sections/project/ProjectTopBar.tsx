"use client";

import React from "react";
import { Code2, Download, Eye, Share2 } from "lucide-react";

export type WorkspaceView = "code" | "preview";

interface ProjectTopBarProps {
  workspaceView: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
}

const ProjectTopBar: React.FC<ProjectTopBarProps> = ({ workspaceView, onViewChange }) => {
  return (
    <div className="flex h-11 shrink-0 overflow-hidden rounded-[15px] border border-[#28282A] bg-[#0f1013]">
      <div className="w-[28%] border-r border-[#28282A] bg-[#111114]" />

      <div className="flex min-w-0 flex-1 items-center justify-between bg-[#111114] px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onViewChange("code")}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-medium transition ${
              workspaceView === "code"
                ? "border-[#343741] bg-[#1b1c20] text-white"
                : "border-transparent text-white/55 hover:border-[#2b2d34] hover:bg-white/[0.03] hover:text-white/82"
            }`}
          >
            <Code2 size={14} />
            <span>Code</span>
          </button>

          <button
            type="button"
            onClick={() => onViewChange("preview")}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[11px] font-medium transition ${
              workspaceView === "preview"
                ? "border-[#343741] bg-[#1b1c20] text-white"
                : "border-transparent text-white/55 hover:border-[#2b2d34] hover:bg-white/[0.03] hover:text-white/82"
            }`}
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-[11px] font-medium text-white/55 transition hover:border-[#2b2d34] hover:bg-white/[0.03] hover:text-white/82"
          >
            <Download size={14} />
            <span>Download</span>
          </button>

          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-[11px] font-medium text-white/55 transition hover:border-[#2b2d34] hover:bg-white/[0.03] hover:text-white/82"
          >
            <Share2 size={14} />
            <span>Share</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectTopBar;
