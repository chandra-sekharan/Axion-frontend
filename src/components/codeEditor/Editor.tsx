"use client";

import React, { useEffect, useMemo, useState } from "react";
import FileTree from "./components/FileTree";
import CodeEditor from "./CodeEditor";

type EditorItem =
  | {
      type: "file";
      file: string;
      code: string;
    }
  | {
      type: "progress";
      text: string;
    }
  | {
      type: "chat";
      role: "user" | "assistant";
      text: string;
    };

interface EditorProps {
  items: EditorItem[];
  onFileChange?: (filePath: string, content: string) => void;
}

const Editor: React.FC<EditorProps> = ({ items, onFileChange }) => {
  const [selectedFile, setSelectedFile] = useState<string>("");

  const fileMap = useMemo<Record<string, string>>(() => {
    return items.reduce<Record<string, string>>((accumulator, item) => {
      if (item.type === "file") {
        accumulator[item.file] = item.code;
      }

      return accumulator;
    }, {});
  }, [items]);

  const filePaths = useMemo(() => Object.keys(fileMap), [fileMap]);

  useEffect(() => {
    if (filePaths.length === 0) {
      if (selectedFile) {
        setSelectedFile("");
      }
      return;
    }

    if (!selectedFile || !fileMap[selectedFile]) {
      setSelectedFile(filePaths[0]);
    }
  }, [fileMap, filePaths, selectedFile]);

  const selectedCode = selectedFile ? fileMap[selectedFile] ?? "" : "";

  const handleContentChange = (newContent: string) => {
    if (!selectedFile) {
      return;
    }

    onFileChange?.(selectedFile, newContent);
  };

  return (
    <div className="flex h-full bg-[#1e1e1e] text-[#d4d4d4]">
      <div className="w-72 shrink-0 border-r border-[#2d2d2d]">
        <FileTree files={filePaths} selectedPath={selectedFile} onSelect={setSelectedFile} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {selectedFile ? (
          <>
            <div className="border-b border-[#2d2d2d] bg-[#181818] px-4 py-3">
              <p className="truncate text-xs font-medium text-[#c5c5c5]">{selectedFile}</p>
            </div>

            <div className="min-h-0 flex-1 overflow-auto bg-[#1e1e1e]">
              <CodeEditor
                filePath={selectedFile}
                content={selectedCode}
                onChange={handleContentChange}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center bg-[#1e1e1e] text-[#8b949e]">
            <div className="text-center">
              <p className="text-base font-medium text-[#d4d4d4]">No files available</p>
              <p className="mt-2 text-sm text-[#8b949e]">
                File output will appear here when generation starts.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Editor;
