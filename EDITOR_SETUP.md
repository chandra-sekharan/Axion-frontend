# Code Editor Components Setup

## Overview
A complete code editor implementation with file tree navigation and CodeMirror syntax highlighting.

## Components

### 1. **FileTree Component** (`src/components/codeEditor/components/FileTree.tsx`)
- Displays hierarchical file/folder structure
- Collapsible folders with expand/collapse icons
- File selection with visual highlighting
- Responsive styling with Tailwind CSS
- Icons from lucide-react (File, Folder, ChevronRight, ChevronDown)

**Props:**
- `tree: FileNode[]` - Array of file nodes from buildTree function
- `onSelect: (path, content) => void` - Callback when file is selected
- `selectedPath?: string` - Currently selected file path for highlighting

### 2. **CodeEditor Component** (`src/components/codeEditor/CodeEditor.tsx`)
- Powered by CodeMirror 6
- Automatic syntax highlighting for multiple languages
- Supported languages: JavaScript, TypeScript, Python, HTML, CSS, JSON, XML, Markdown
- One Dark theme for better readability
- Real-time content updates via onChange callback
- Read-only mode support

**Props:**
- `filePath: string` - Current file path (used to determine language)
- `content: string` - File content to display
- `onChange?: (content) => void` - Called when content is modified
- `readOnly?: boolean` - Prevent editing (default: false)

### 3. **Editor Component** (`src/components/codeEditor/Editor.tsx`)
- Main component combining FileTree + CodeEditor
- Split layout (25% sidebar, 75% editor)
- File breadcrumb display
- Empty state when no file selected

**Props:**
- `fileTree: FileNode[]` - File structure from useFileTree hook
- `onFileChange?: (path, content) => void` - Callback for file changes

## Usage

### In a Page Component:
```tsx
import Editor from "@/src/components/codeEditor/Editor";
import { useFileTree } from "@/hooks/useFileTree";

export default function MyEditorPage() {
  const fileTree = useFileTree(); // Uses useGenerateStore

  return (
    <div className="h-screen">
      <Editor fileTree={fileTree} />
    </div>
  );
}
```

### Data Structure
The file tree uses the format from `buildTree`:
```typescript
type FileNode = {
  name: string;
  type: "file" | "folder";
  path: string;
  children?: FileNode[];
  content?: string;
}
```

## Styling
- **Dark theme** using Tailwind CSS (slate-900, slate-800, etc.)
- **Responsive layout** with flex containers
- **Smooth transitions** and hover effects
- **Color coding**: Yellow folder icons, Blue selection highlight

## Dependencies Installed
- `codemirror` ^6.0.2 (core)
- `@codemirror/lang-javascript` (JS/TS support)
- `@codemirror/lang-python` (Python support)
- `@codemirror/lang-html` (HTML support)
- `@codemirror/lang-css` (CSS support)
- `@codemirror/lang-json` (JSON support)
- `@codemirror/lang-xml` (XML support)
- `@codemirror/lang-markdown` (Markdown support)
- `@codemirror/theme-one-dark` (Dark theme)
- `lucide-react` (Icons - already installed)

## Features
✅ File tree with expand/collapse folders
✅ Syntax highlighting for 8+ languages
✅ Real-time content editing
✅ Selected file highlighting
✅ Responsive dark UI
✅ Small bundle size (CodeMirror 6 is optimized)
✅ File path breadcrumb
✅ Empty state message

## Notes
- The Editor uses the `useFileTree` hook which pulls files from `useGenerateStore`
- File saving logic should be added via the `onFileChange` callback
- Language detection is automatic based on file extension
- The component is a client-side component (uses "use client")
