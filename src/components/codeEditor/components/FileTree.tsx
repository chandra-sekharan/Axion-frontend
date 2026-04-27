import React, { useState } from "react";

type FileNode = {
  type: "file";
  content: string;
};

type FolderNode = {
  type: "folder";
  children: Record<string, NodeType>;
};

type NodeType = FileNode | FolderNode;

type Props = {
  tree: Record<string, NodeType>;
  onSelect: (filePath: string, content: string) => void;
  basePath?: string;
};

const FileTree: React.FC<Props> = ({ tree, onSelect, basePath = "" }) => {
  return (
    <div>
      {Object.entries(tree).map(([name, node]) => (
        <TreeNode
          key={name}
          name={name}
          node={node}
          path={`${basePath}/${name}`}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
};

type TreeNodeProps = {
  name: string;
  node: NodeType;
  path: string;
  onSelect: (filePath: string, content: string) => void;
};

const TreeNode: React.FC<TreeNodeProps> = ({
  name,
  node,
  path,
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  if (node.type === "file") {
    return (
      <div
        style={{
          paddingLeft: "16px",
          cursor: "pointer",
        }}
        onClick={() => onSelect(path, node.content)}
      >
        📄 {name}
      </div>
    );
  }

  return (
    <div style={{ paddingLeft: "8px" }}>
      <div
        style={{
          cursor: "pointer",
          fontWeight: "bold",
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? "📂" : "📁"} {name}
      </div>

      {isOpen && (
        <div style={{ marginLeft: "12px" }}>
          {Object.entries(node.children).map(([childName, childNode]) => (
            <TreeNode
              key={childName}
              name={childName}
              node={childNode}
              path={`${path}/${childName}`}
              onSelect={onSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileTree;