"use client";

import React from "react";
import Editor from "@/src/components/codeEditor/Editor";

const sampleItems = [
  {
    type: "file" as const,
    file: "src/App.tsx",
    code: "export default function App() {\n  return <div>Hello Axion</div>;\n}\n"
  },
  {
    type: "file" as const,
    file: "package.json",
    code: '{\n  "name": "axion-app"\n}\n'
  }
];

export default function CodeEditorExample() {
  const handleFileChange = (filePath: string, content: string) => {
    console.log(`File changed: ${filePath}`);
    console.log(`New content length: ${content.length}`);
  };

  return (
    <div className="h-screen w-full">
      <Editor items={sampleItems} onFileChange={handleFileChange} />
    </div>
  );
}

export function CodeEditorWithHeader() {
  return (
    <div className="flex h-screen flex-col bg-slate-900">
      <div className="border-b border-slate-700 bg-slate-800 px-6 py-4">
        <h1 className="text-2xl font-bold text-white">Code Editor</h1>
        <p className="text-sm text-slate-400">Edit your project files</p>
      </div>

      <div className="flex-1 overflow-hidden">
        <Editor items={sampleItems} />
      </div>

      <div className="border-t border-slate-700 bg-slate-800 px-6 py-2 text-xs text-slate-400">
        <p>Ready to edit - All changes are tracked</p>
      </div>
    </div>
  );
}

export function CodeViewer() {
  return (
    <div className="h-screen w-full">
      <Editor items={sampleItems} />
    </div>
  );
}
