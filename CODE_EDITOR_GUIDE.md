# Code Editor Implementation - Complete Guide

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│           Project Page / Routes             │
│     (project.tsx / other pages)             │
└────────────────────┬────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────┐
│         Editor Component (Main)             │
│  - Manages file selection & display         │
│  - Combines FileTree + CodeEditor           │
└────────────────────┬────────────────────────┘
         ┌───────────┴───────────┐
         ↓                       ↓
┌─────────────────────┐  ┌──────────────────┐
│   FileTree (25%)    │  │ CodeEditor (75%) │
│   - JSON input      │  │ - CodeMirror 6   │
│   - Folder/Files    │  │ - Syntax HL      │
│   - Tree nav        │  │ - 8+ languages   │
└─────────────────────┘  └──────────────────┘
         ↓                       ↓
┌─────────────────────────────────────────────┐
│       useFileTree Hook (Data Source)        │
│  - Pulls files from useGenerateStore        │
│  - Converts to FileNode[] with buildTree    │
└─────────────────────────────────────────────┘
```

## Component Flow

### 1. Data Flow
```
useGenerateStore (Zustand)
        ↓
useFileTree hook
        ↓
buildTree function (converts to FileNode[])
        ↓
Editor component receives fileTree
        ↓
FileTree + CodeEditor render
```

### 2. User Interaction Flow
```
User clicks file in FileTree
        ↓
onSelect callback triggered
        ↓
Editor state updates with selected file
        ↓
CodeEditor displays file content
        ↓
User edits code
        ↓
onChange callback → onFileChange prop
        ↓
Parent component handles update (save, etc.)
```

## Component Specifications

### FileTree Component
**Location:** `src/components/codeEditor/components/FileTree.tsx`

**Input Format:**
```typescript
const fileTree: FileNode[] = [
  {
    name: "src",
    type: "folder",
    path: "src",
    children: [
      {
        name: "index.tsx",
        type: "file",
        path: "src/index.tsx",
        content: "export default ..."
      }
    ]
  }
]
```

**Features:**
- ✅ Recursive folder navigation
- ✅ Expand/collapse with animations
- ✅ File selection highlighting
- ✅ Icons from lucide-react
- ✅ Responsive dark theme
- ✅ Smooth hover effects

**Props:**
```typescript
tree: FileNode[]              // File structure
onSelect: (path, content) => void  // File selection
selectedPath?: string         // Current selection
```

### CodeEditor Component
**Location:** `src/components/codeEditor/CodeEditor.tsx`

**Supported Languages:**
- JavaScript / JSX
- TypeScript / TSX
- Python
- HTML
- CSS
- JSON
- XML
- Markdown

**Features:**
- ✅ Auto syntax highlighting
- ✅ One Dark theme (dark ui)
- ✅ Line numbers (via basicSetup)
- ✅ Multi-cursor support
- ✅ Keyboard shortcuts
- ✅ Code folding
- ✅ Real-time change detection

**Props:**
```typescript
filePath: string              // For language detection
content: string               // Code to display
onChange?: (content) => void  // Edit callback
readOnly?: boolean            // No editing mode
```

### Editor Component
**Location:** `src/components/codeEditor/Editor.tsx`

**Features:**
- ✅ Split layout (sidebar + editor)
- ✅ File breadcrumb
- ✅ Empty state
- ✅ Keyboard optimized
- ✅ Full height responsive

**Props:**
```typescript
fileTree: FileNode[]
onFileChange?: (path, content) => void
```

## Usage Examples

### Basic Usage in a Page
```typescript
import { Editor } from "@/src/components/codeEditor";
import { useFileTree } from "@/hooks/useFileTree";

export default function EditorPage() {
  const fileTree = useFileTree();
  
  return (
    <div className="h-screen">
      <Editor fileTree={fileTree} />
    </div>
  );
}
```

### With File Change Handling
```typescript
const handleFileChange = (filePath: string, content: string) => {
  // Save to backend
  await api.saveFile(filePath, content);
  
  // Or update store
  updateFileInStore(filePath, content);
  
  // Or track changes
  setChanges(prev => ({ ...prev, [filePath]: content }));
};

<Editor fileTree={fileTree} onFileChange={handleFileChange} />
```

### With Custom Layout
```typescript
<div className="flex flex-col h-screen">
  <header className="bg-slate-800 p-4">
    <h1>My Editor</h1>
  </header>
  <div className="flex-1 overflow-hidden">
    <Editor fileTree={fileTree} />
  </div>
  <footer className="bg-slate-800 p-2">
    Ready
  </footer>
</div>
```

## Styling

### Theme Colors
- **Background:** slate-900 (#0f172a)
- **Sidebar:** slate-900 + borders
- **Editor:** slate-950 (#030712)
- **Selection:** blue-600 (#2563eb)
- **Folders:** yellow-500 (#eab308)
- **Text:** slate-200 (#e2e8f0)

### Layout
- **Viewport:** Full height
- **Sidebar:** Fixed 256px (16rem)
- **Editor:** Flex 1 (remaining space)
- **Padding/Margins:** Consistent 2px, 12px, 16px grid

## Performance Optimizations

1. **CodeMirror 6:** Lightweight (~ 50KB gzipped)
2. **Lazy Language Loading:** Languages loaded on-demand
3. **Efficient Re-renders:** React state updates only when needed
4. **Memoization:** Can be added if needed

## Styling Framework
- **Tailwind CSS:** Primary styling
- **lucide-react:** Icon library (already installed)
- **CodeMirror CSS:** Built-in (One Dark theme)

## Dependencies Required

### Core
- `codemirror` ^6.0.2 ✅
- `react` ^19.0.0 ✅
- `react-dom` ^19.0.0 ✅

### Language Support
- `@codemirror/lang-javascript` ✅
- `@codemirror/lang-python` ✅
- `@codemirror/lang-html` ✅
- `@codemirror/lang-css` ✅
- `@codemirror/lang-json` ✅
- `@codemirror/lang-xml` ✅
- `@codemirror/lang-markdown` ✅

### Theme
- `@codemirror/theme-one-dark` ✅

### UI
- `lucide-react` ^0.577.0 ✅
- `tailwindcss` ^3.4.0 ✅

## File Structure
```
src/components/codeEditor/
├── index.ts                 # Exports
├── Editor.tsx              # Main component
├── CodeEditor.tsx          # CodeMirror wrapper
├── EXAMPLES.tsx            # Usage examples
├── components/
│   └── FileTree.tsx        # File navigator
└── [other components...]

hooks/
└── useFileTree.tsx         # Gets files from store

lib/
└── buildTree.tsx           # Converts to tree structure

sections/project/
└── project.tsx             # Page that uses Editor
```

## Testing the Editor

1. **Open project page** where Editor is used
2. **Click on a file** in the FileTree sidebar
3. **Verify:**
   - File opens with syntax highlighting
   - File path shows in breadcrumb
   - Code is editable
   - onChange callback fires
4. **Expand/collapse folders** - should animate smoothly

## Troubleshooting

### Languages not highlighting
- Check file extension matches supported types
- Verify language imports in CodeEditor.tsx

### Editor not appearing
- Check fileTree has correct structure from buildTree
- Verify className styles are applied (Tailwind configured)

### Performance issues
- CodeMirror 6 is optimized for large files
- Consider virtualizing tree for 1000+ files

## Future Enhancements
- [ ] Tab bar for multiple open files
- [ ] Search & replace functionality
- [ ] File save indicator
- [ ] Undo/redo tracking
- [ ] Minimap (CodeMirror extension)
- [ ] Custom themes
- [ ] Split editor panes
- [ ] Keyboard shortcuts UI
