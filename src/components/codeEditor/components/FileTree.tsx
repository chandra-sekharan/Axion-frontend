"use client";

import React from "react";
import { FileCode2 } from "lucide-react";

type FileTreeProps = {
  files: string[];
  selectedPath?: string | null;
  onSelect: (filePath: string) => void;
};

const FileTree: React.FC<FileTreeProps> = ({ files, selectedPath, onSelect }) => {
  return (
    <div className="h-full overflow-y-auto bg-[#181818] text-[#d4d4d4]">
      <div className="border-b border-[#2d2d2d] px-4 py-3">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8b949e]">
          Files
        </h3>
      </div>

      <div className="py-2">
        {files.map((filePath) => {
          const isSelected = selectedPath === filePath;

          return (
            <button
              key={filePath}
              type="button"
              onClick={() => onSelect(filePath)}
              className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition ${
                isSelected
                  ? "bg-[#37373d] text-white"
                  : "text-[#c5c5c5] hover:bg-[#252526] hover:text-white"
              }`}
            >
              <FileCode2 size={16} className="shrink-0 text-[#8b949e]" />
              <span className="truncate">{filePath}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FileTree;
