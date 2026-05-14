"use client";

import React, { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import { EditorView, basicSetup } from "codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { json } from "@codemirror/lang-json";
import { xml } from "@codemirror/lang-xml";
import { markdown } from "@codemirror/lang-markdown";
import { oneDark } from "@codemirror/theme-one-dark";

interface CodeEditorProps {
  filePath: string;
  content: string;
  onChange?: (content: string) => void;
  readOnly?: boolean;
}

const getLanguageExtension = (filePath: string) => {
  const ext = filePath.split(".").pop()?.toLowerCase();

  switch (ext) {
    case "js":
    case "jsx":
      return javascript({ jsx: true });
    case "ts":
    case "tsx":
      return javascript({ jsx: true });
    case "py":
      return python();
    case "html":
      return html();
    case "css":
      return css();
    case "json":
      return json();
    case "xml":
      return xml();
    case "md":
      return markdown();
    default:
      return [];
  }
};

const fullHeightEditorTheme = EditorView.theme({
  "&": {
    height: "100%",
    backgroundColor: "#111217",
    color: "#d6d8e1",
  },
  ".cm-editor": {
    backgroundColor: "#111217",
  },
  ".cm-scroller, .cm-gutters, .cm-gutters.cm-gutters-before": {
    backgroundColor: "#111217",
  },
  ".cm-scroller": {
    overflow: "auto",
    minHeight: "100%",
  },
  ".cm-content, .cm-gutter": {
    minHeight: "100%",
  },
  ".cm-content": {
    padding: "20px 0 28px",
    caretColor: "#d8c8ff",
  },
  ".cm-line": {
    padding: "0 20px",
  },
  ".cm-activeLine": {
    backgroundColor: "rgba(183, 140, 255, 0.08)",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "rgba(183, 140, 255, 0.08)",
  },
  ".cm-gutters": {
    borderRight: "1px solid rgba(255,255,255,0.05)",
    color: "rgba(255,255,255,0.28)",
  },
  ".cm-gutters.cm-gutters-before": {
    backgroundColor: "#111217",
  },
  ".cm-gutter": {
    backgroundColor: "#111217",
  },
  ".cm-lineNumbers .cm-gutterElement": {
    color: "rgba(255,255,255,0.28)",
  },
  ".cm-selectionBackground, ::selection": {
    backgroundColor: "rgba(183, 140, 255, 0.24) !important",
  },
  ".cm-cursor": {
    borderLeftColor: "#d8c8ff",
  },
});

const CodeEditor: React.FC<CodeEditorProps> = ({
  filePath,
  content,
  onChange,
  readOnly = false,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  useEffect(() => {
    if (!editorRef.current) return;

    // Clean up previous editor
    if (viewRef.current) {
      viewRef.current.destroy();
    }

    // Create new editor
    const state = EditorState.create({
      doc: content,
      extensions: [
        basicSetup,
        getLanguageExtension(filePath),
        oneDark,
        fullHeightEditorTheme,
        ...(onChange
          ? [
              EditorView.updateListener.of((update) => {
                if (update.docChanged) {
                  onChange(update.state.doc.toString());
                }
              }),
            ]
          : []),
        EditorView.editable.of(!readOnly),
      ],
    });

    const view = new EditorView({
      state,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
    };
  }, [filePath, content, onChange, readOnly]);

  return (
    <div
      ref={editorRef}
      className="h-full w-full bg-[#111217] text-slate-200"
      style={{
        fontSize: "14px",
        fontFamily: 'ui-monospace, SFMono-Regular, "SF Mono", monospace',
      }}
    />
  );
};

export default CodeEditor;
