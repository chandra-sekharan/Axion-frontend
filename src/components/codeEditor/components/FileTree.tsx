"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronRight,
  FileCode2,
  FileImage,
  FileJson2,
  FileText,
  Folder,
  FolderOpen,
  Braces,
} from "lucide-react";

type FileTreeProps = {
  files: string[];
  selectedPath?: string | null;
  onSelect: (filePath: string) => void;
};

type TreeNode = {
  name: string;
  path: string;
  type: "folder" | "file";
  children?: TreeNode[];
};

const createTree = (files: string[]): TreeNode[] => {
  const root: TreeNode[] = [];

  files.forEach((filePath) => {
    const segments = filePath.split("/").filter(Boolean);
    let currentLevel = root;
    let currentPath = "";

    segments.forEach((segment, index) => {
      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
      const isFile = index === segments.length - 1;
      let existingNode = currentLevel.find((node) => node.name === segment);

      if (!existingNode) {
        existingNode = {
          name: segment,
          path: currentPath,
          type: isFile ? "file" : "folder",
          children: isFile ? undefined : [],
        };
        currentLevel.push(existingNode);
      }

      if (!isFile) {
        existingNode.children ??= [];
        currentLevel = existingNode.children;
      }
    });
  });

  const sortNodes = (nodes: TreeNode[]): TreeNode[] =>
    [...nodes]
      .sort((left, right) => {
        if (left.type !== right.type) {
          return left.type === "folder" ? -1 : 1;
        }

        return left.name.localeCompare(right.name);
      })
      .map((node) => ({
        ...node,
        children: node.children ? sortNodes(node.children) : undefined,
      }));

  return sortNodes(root);
};

const getDefaultExpanded = (files: string[], selectedPath?: string | null) => {
  const expanded = new Set<string>();

  files.forEach((filePath) => {
    const segments = filePath.split("/").filter(Boolean);
    if (segments.length > 1) {
      expanded.add(segments[0]);
    }
  });

  if (selectedPath) {
    const segments = selectedPath.split("/").filter(Boolean);
    let currentPath = "";

    segments.slice(0, -1).forEach((segment) => {
      currentPath = currentPath ? `${currentPath}/${segment}` : segment;
      expanded.add(currentPath);
    });
  }

  return expanded;
};

const getFileIcon = (fileName: string) => {
  const extension = fileName.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "ts":
    case "tsx":
    case "js":
    case "jsx":
      return <Braces size={14} className="text-white/56" />;
    case "json":
      return <FileJson2 size={14} className="text-white/56" />;
    case "md":
    case "txt":
      return <FileText size={14} className="text-white/56" />;
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "webp":
    case "svg":
      return <FileImage size={14} className="text-white/56" />;
    default:
      return <FileCode2 size={14} className="text-white/56" />;
  }
};

type TreeItemProps = {
  node: TreeNode;
  depth: number;
  expandedPaths: Set<string>;
  selectedPath?: string | null;
  onToggle: (path: string) => void;
  onSelect: (filePath: string) => void;
};

const TreeItem: React.FC<TreeItemProps> = ({
  node,
  depth,
  expandedPaths,
  selectedPath,
  onToggle,
  onSelect,
}) => {
  const isFolder = node.type === "folder";
  const isExpanded = isFolder && expandedPaths.has(node.path);
  const isSelected = selectedPath === node.path;
  const paddingLeft = 14 + depth * 14;

  if (isFolder) {
    return (
      <div className="space-y-1">
        <button
          type="button"
          onClick={() => onToggle(node.path)}
          className="group flex w-full items-center py-1 text-left transition hover:bg-white/5"
          style={{ paddingLeft }}
        >
          <ChevronRight
            size={12}
            className={`mr-1 shrink-0 text-white/45 transition duration-200 ${
              isExpanded ? "rotate-90 text-white/68" : ""
            }`}
          />
          <span className="mr-2 flex h-4 w-4 shrink-0 items-center justify-center">
            {isExpanded ? (
              <FolderOpen size={14} className="text-white/72" />
            ) : (
              <Folder size={14} className="text-white/58" />
            )}
          </span>
          <span className="truncate text-[12px] font-medium text-white/72 group-hover:text-white/92">
            {node.name}
          </span>
        </button>

        {isExpanded && node.children && (
          <div className="space-y-1">
            {node.children.map((child) => (
              <TreeItem
                key={child.path}
                node={child}
                depth={depth + 1}
                expandedPaths={expandedPaths}
                selectedPath={selectedPath}
                onToggle={onToggle}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(node.path)}
      className={`group flex w-full items-center py-1 text-left transition ${
        isSelected
          ? "bg-[#b78cff1a] text-[#d7c3ff]"
          : "hover:bg-white/5"
      }`}
      style={{
        paddingLeft: paddingLeft + 19,
        boxShadow: isSelected ? "inset 2px 0 0 #b78cff" : "none",
      }}
    >
      <span className="mr-2 flex h-4 w-4 shrink-0 items-center justify-center">
        {getFileIcon(node.name)}
      </span>
      <div className="min-w-0">
        <p
          className={`truncate text-[13px] font-medium ${
            isSelected ? "text-[#e5dbff]" : "text-white/64 group-hover:text-white/90"
          }`}
        >
          {node.name}
        </p>
      </div>
    </button>
  );
};

const FileTree: React.FC<FileTreeProps> = ({ files, selectedPath, onSelect }) => {
  const tree = useMemo(() => createTree(files), [files]);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(
    () => getDefaultExpanded(files, selectedPath),
  );

  useEffect(() => {
    setExpandedPaths((previous) => {
      const next = new Set(previous);

      getDefaultExpanded(files, selectedPath).forEach((path) => {
        next.add(path);
      });

      return next;
    });
  }, [files, selectedPath]);

  const handleToggle = (path: string) => {
    setExpandedPaths((previous) => {
      const next = new Set(previous);

      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }

      return next;
    });
  };

  return (
    <div className="h-full overflow-y-auto bg-[#111114] text-white">
      <div className="space-y-1 px-2 py-2">
        {tree.map((node) => (
          <TreeItem
            key={node.path}
            node={node}
            depth={0}
            expandedPaths={expandedPaths}
            selectedPath={selectedPath}
            onToggle={handleToggle}
            onSelect={onSelect}
          />
        ))}

        {files.length === 0 && (
          <div className="px-2 py-6 text-center">
            <p className="text-sm font-medium text-white/72">No files yet</p>
            <p className="mt-1 text-xs text-white/34">
              Generated files will appear here in a nested tree.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileTree;
