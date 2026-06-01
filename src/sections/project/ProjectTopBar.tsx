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
