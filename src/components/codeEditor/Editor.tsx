"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FileCode2, Search, X } from "lucide-react";
import FileTree from "./components/FileTree";
import CodeEditor from "./CodeEditor";
import { useProjectStore } from "@/store/useProjectStore";
import { useGenerateStore } from "@/store/useGenerateStore";

type EditorItem =
  | {
      type: "file";
      file: string;
      code: string;
    }
  | {
      type: "iframe";
      role: "user" | "assistant";
      kind: "preview-ready";
      text: string;
      url?: string;
    }
  | {
      type: "chat";
      role: "user" | "assistant";
      kind: "text" | "todos" | "agent-action" | "preview-ready";
      text?: string;
      todos?: any[];
      url?: string;
    };

interface EditorProps {
  items: EditorItem[];
  projectId?: string;
  onFileChange?: (filePath: string, content: string) => void;
}

type ExplorerMode = "files" | "search";

const Editor: React.FC<EditorProps> = ({ items, projectId, onFileChange }) => {
  const [selectedFile, setSelectedFile] = useState<string>("");
  const [openFiles, setOpenFiles] = useState<string[]>([]);
  const [explorerMode, setExplorerMode] = useState<ExplorerMode>("files");
  const [searchQuery, setSearchQuery] = useState("");
  // Tracks user's manual edits per file so they survive file tab switches
  const [localEdits, setLocalEdits] = useState<Record<string, string>>({});
  const { saveProject } = useProjectStore();
  // One debounce timer per file so switching files never cancels another file's pending save
  const saveTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const fileMap = useMemo<Record<string, string>>(() => {
    return items.reduce<Record<string, string>>((accumulator, item) => {
      if (item.type === "file") {
        const normalizedPath = item.file.replace(/\\/g, "/");
        accumulator[normalizedPath] = item.code;
      }
      return accumulator;
    }, {});
  }, [items]);

  const filePaths = useMemo(() => Object.keys(fileMap), [fileMap]);
  const searchResults = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    if (!normalizedQuery) {
      return [];
    }

    return filePaths
      .map((filePath) => {
        const content = fileMap[filePath] ?? "";
        const normalizedPath = filePath.toLowerCase();
        const normalizedFileName = filePath.split("/").pop()?.toLowerCase() ?? "";
        const normalizedContent = content.toLowerCase();

        const pathMatch = normalizedPath.includes(normalizedQuery);
        const fileNameMatch = normalizedFileName.includes(normalizedQuery);
        const contentIndex = normalizedContent.indexOf(normalizedQuery);

        if (!pathMatch && !fileNameMatch && contentIndex === -1) {
          return null;
        }

        const preview =
          contentIndex >= 0
            ? content
                .slice(Math.max(0, contentIndex - 36), Math.min(content.length, contentIndex + 84))
                .replace(/\s+/g, " ")
                .trim()
            : "Path match";

        return {
          filePath,
          preview,
          matchType: contentIndex >= 0 ? "code" : fileNameMatch ? "file" : "path",
        };
      })
      .filter((result): result is NonNullable<typeof result> => Boolean(result));
  }, [fileMap, filePaths, searchQuery]);

  useEffect(() => {
    if (filePaths.length === 0) {
      setOpenFiles((currentOpenFiles) => (currentOpenFiles.length === 0 ? currentOpenFiles : []));
      setSelectedFile((currentSelectedFile) => (currentSelectedFile ? "" : currentSelectedFile));
      return;
    }

    const validOpenFiles = openFiles.filter((filePath) => Boolean(fileMap[filePath]));

    if (validOpenFiles.length !== openFiles.length) {
      setOpenFiles(validOpenFiles);
    }

    if (selectedFile && !fileMap[selectedFile]) {
      const nextSelectedFile = validOpenFiles[validOpenFiles.length - 1] ?? filePaths[0] ?? "";
      setSelectedFile(nextSelectedFile);
      return;
    }

    if (!selectedFile) {
      const nextSelectedFile = validOpenFiles[0] ?? filePaths[0] ?? "";
      if (nextSelectedFile) {
        setSelectedFile(nextSelectedFile);
      }
    }
  }, [fileMap, filePaths, openFiles, selectedFile]);

  useEffect(() => {
    if (!selectedFile) {
      return;
    }

    setOpenFiles((currentOpenFiles) => {
      if (currentOpenFiles.includes(selectedFile)) {
        return currentOpenFiles;
      }

      return [...currentOpenFiles, selectedFile];
    });
  }, [selectedFile]);

  const handleFileSelect = (filePath: string) => {
    setOpenFiles((currentOpenFiles) => {
      if (currentOpenFiles.includes(filePath)) {
        return currentOpenFiles;
      }

      return [...currentOpenFiles, filePath];
    });

    setSelectedFile(filePath);
  };

  const handleCloseFile = (filePath: string) => {
    setOpenFiles((currentOpenFiles) => {
      const nextOpenFiles = currentOpenFiles.filter((openFile) => openFile !== filePath);

      if (selectedFile === filePath) {
        const closingFileIndex = currentOpenFiles.indexOf(filePath);
        const nextSelectedFile =
          nextOpenFiles[closingFileIndex - 1] ??
          nextOpenFiles[closingFileIndex] ??
          "";

        setSelectedFile(nextSelectedFile);
      }

      return nextOpenFiles;
    });
    // Discard the local edit for this file when the tab is closed
    setLocalEdits((prev) => {
      if (!prev[filePath]) return prev;
      const next = { ...prev };
      delete next[filePath];
      return next;
    });
  };

  // Prefer the user's in-progress edits over what the AI last wrote to fileMap
  const selectedCode = selectedFile
    ? (localEdits[selectedFile] ?? fileMap[selectedFile] ?? "")
    : "";

  const handleContentChange = useCallback((newContent: string) => {
    if (!selectedFile) return;

    onFileChange?.(selectedFile, newContent);

    // Persist the user's edit so switching tabs doesn't reset to the AI version
    setLocalEdits((prev) => ({ ...prev, [selectedFile]: newContent }));

    if (!projectId) return;

    // Use a per-file timer so switching files never cancels another file's pending save
    const existing = saveTimersRef.current.get(selectedFile);
    if (existing) clearTimeout(existing);

    const filePath = selectedFile; // capture for async closure
    const code = newContent;

    const timer = setTimeout(() => {
      saveTimersRef.current.delete(filePath);
      saveProject(projectId, { filePath, code }).then(() => {
        // Sync the store so fileMap reflects the saved code.
        // After this, localEdits for this file is no longer needed.
        useGenerateStore.getState().updateFileInMessages(filePath, code);
        setLocalEdits((prev) => {
          // Only clear if the user hasn't typed even more since this save fired
          if (prev[filePath] !== code) return prev;
          const next = { ...prev };
          delete next[filePath];
          return next;
        });
      });
    }, 1500);

    saveTimersRef.current.set(selectedFile, timer);
  }, [selectedFile, projectId, saveProject, onFileChange]);

  useEffect(() => {
    return () => {
      saveTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="flex h-full bg-[#0f1013] text-[#d4d4d4]">
      <div className="flex w-[240px] shrink-0 flex-col border-r border-[#202026] bg-[#111114]">
        <div className="flex h-10 items-end border-b border-[#202026] px-3 gap-6">
          <button
            type="button"
            onClick={() => setExplorerMode("files")}
            className={`flex items-center gap-1 pb-2 text-[12px] font-medium transition ${
              explorerMode === "files"
                ? "border-b border-[#c9c2ff] text-white"
                : "text-white/42 hover:text-white/72"
            }`}
          >
            <FileCode2 size={14} />
            Files
          </button>
          <button
            type="button"
            onClick={() => setExplorerMode("search")}
            className={`flex items-center gap-1 pb-2 text-[12px] font-medium transition ${
              explorerMode === "search"
                ? "border-b border-[#c9c2ff] text-white"
                : "text-white/42 hover:text-white/72"
            }`}
          >
            <Search size={14} />
            Search
          </button>
        </div>

        {explorerMode === "files" ? (
          <div className="min-h-0 flex-1">
            <FileTree files={filePaths} selectedPath={selectedFile} onSelect={handleFileSelect} />
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col bg-[#111114]">
            <div className="border-b border-[#202026] p-2">
              <div className="flex items-center gap-2 border border-[#262833] bg-[#14151b] px-2">
                <Search size={13} className="shrink-0 text-white/32" />
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search files or code"
                  className="h-9 w-full bg-transparent text-[12px] text-white outline-none placeholder:text-white/28"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-white/32 transition hover:text-white/72"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
              {!searchQuery.trim() ? (
                <div className="px-2 py-4 text-xs text-white/34">
                  Search by file name, full path, or code inside a file.
                </div>
              ) : searchResults.length === 0 ? (
                <div className="px-2 py-4 text-xs text-white/34">No results found.</div>
              ) : (
                <div className="space-y-1">
                  {searchResults.map((result) => {
                    const isSelected = result.filePath === selectedFile;

                    return (
                      <button
                        key={`${result.filePath}-${result.matchType}`}
                        type="button"
                        onClick={() => handleFileSelect(result.filePath)}
                        className={`w-full text-left transition ${
                          isSelected ? "bg-[#b78cff1a]" : "hover:bg-white/5"
                        }`}
                        style={{
                          boxShadow: isSelected ? "inset 2px 0 0 #b78cff" : "none",
                        }}
                      >
                        <div className="flex items-start gap-2 px-2 py-2">
                          <span className="mt-0.5 text-white/50">
                            <FileCode2 size={13} />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-medium text-white/84">
                              {result.filePath.split("/").pop()}
                            </p>
                            <p className="truncate text-[10px] text-white/34">
                              {result.filePath.split("/").join(" > ")}
                            </p>
                            <p className="mt-1 max-h-8 overflow-hidden text-[10px] text-white/44">
                              {result.preview}
                            </p>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#0f1013]">
        {selectedFile ? (
          <>
            <div className="flex items-end border-b border-[#202026] bg-[#121318] ">
              <div className="flex h-full max-w-full items-center  overflow-x-auto overflow-y-hidden">
                {openFiles.map((filePath) => {
                  const isActive = filePath === selectedFile;
                  const fileName = filePath.split("/").pop() ?? filePath;

                  return (
                    <div
                      key={filePath}
                      className={`flex shrink-0 items-center gap-2 border border-b-0 px-3 py-2 text-xs transition ${
                        isActive
                          ? "border-[#323540] bg-[#1a1c22] text-white"
                          : "border-[#252730] bg-[#14161b] text-white/58 hover:bg-[#181a20] hover:text-white/82"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedFile(filePath)}
                        className="max-w-[140px] truncate text-left font-medium outline-none"
                        title={fileName}
                      >
                        {fileName}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCloseFile(filePath)}
                        className="text-white/38 transition hover:text-white/82"
                        aria-label={`Close ${fileName}`}
                        title={`Close ${fileName}`}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-auto bg-[#111217]">
              <CodeEditor
                filePath={selectedFile}
                content={selectedCode}
                onChange={handleContentChange}
              />
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center bg-[#111217]">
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
