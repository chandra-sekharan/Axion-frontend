# New Editor Layout - 30/70 Split

## Layout Structure

```
┌─────────────────────────────────────────────────────┐
│            EditorLayout Component (100%)             │
├─────────────────────┬───────────────────────────────┤
│                     │                               │
│   LEFT (30%)        │       RIGHT (70%)             │
│   ┌─────────────┐   │   ┌─────────────────────────┐│
│   │             │   │   │   FileTree + CodeEditor││
│   │  Chat Area  │   │   │   (Full Editor)         ││
│   │             │   │   │                         ││
│   ├─────────────┤   │   │  ┌───────────────────┐ ││
│   │             │   │   │  │  File Tree (25%)  │ ││
│   │  Prompt     │   │   │  ├───────────────────┤ ││
│   │  Composer   │   │   │  │  Code Editor      │ ││
│   │  (bottom)   │   │   │  │  (75%)            │ ││
│   │             │   │   │  │                   │ ││
│   └─────────────┘   │   │  └───────────────────┘ ││
│                     │   │                         ││
│                     │   └─────────────────────────┘│
└─────────────────────┴───────────────────────────────┘
```

## Components

### EditorLayout (Parent)
**Location:** `src/components/codeEditor/EditorLayout.tsx`

**Purpose:** Main wrapper component that splits the layout 30/70
- Manages chat state
- Handles prompt submissions
- Coordinates between Chat/Prompt and Editor

**Props:**
```typescript
fileTree: FileNode[]
onFileChange?: (filePath, content) => void
```

### Left Panel (30%)
Contains two sub-sections:

1. **ChatArea** - Upper section (flex)
   - Displays conversation history
   - Shows loading state
   - Auto-scrolls to latest messages

2. **PromptComposer** - Lower section (fixed)
   - Text input for prompts
   - Model selector
   - Mic button for voice input
   - Send button

### Right Panel (70%)
Contains the full Editor component:
- **FileTree** - (25% of editor width)
  - File/folder navigation
  - Selection highlighting
  
- **CodeEditor** - (75% of editor width)
  - CodeMirror with syntax highlighting
  - File content display
  - Real-time editing

## Usage

```typescript
import EditorLayout from "@/src/components/codeEditor/EditorLayout";
import { useFileTree } from "@/hooks/useFileTree";

export default function ProjectPage() {
  const fileTree = useFileTree();

  const handleFileChange = (filePath: string, content: string) => {
    // Save file changes
  };

  return (
    <div className="h-screen">
      <EditorLayout fileTree={fileTree} onFileChange={handleFileChange} />
    </div>
  );
}
```

## Styling Details

### Layout
- **Container:** `flex h-full gap-0`
- **Left Panel:** `w-[30%] flex flex-col`
- **Right Panel:** `flex-1`
- **Background:** `bg-slate-900`
- **Border:** `border-r border-slate-700`

### Left Panel Structure
- **ChatArea:** `flex-1 overflow-y-auto`
- **PromptComposer:** `flex-shrink-0 p-4 bg-slate-900 border-t border-slate-700`

### Chat Messages
- **User messages:** Align right, blue background
- **Assistant messages:** Align left, dark blue background
- **Loading state:** Animated dots

## Feature Highlights

✅ **30/70 Split Layout** - Optimized for multi-panel interface
✅ **Chat History** - Display conversation
✅ **Prompt Input** - PromptComposer styling integrated
✅ **File Editing** - Full code editor with syntax highlighting
✅ **Real-time Updates** - Chat and editor stay synchronized
✅ **Responsive** - Full height layout

## Customization

### Adjust Split Ratio
Change the left panel width:
```jsx
<div className="w-[30%]">        {/* Change 30 to desired % */}
<div className="flex-1">         {/* Right takes remaining */}
```

### Customize PromptComposer
Wrap PromptComposer with custom styling:
```jsx
<div className="custom-composer-wrapper">
  <PromptComposer />
</div>
```

### Add Chat Actions
Extend ChatArea to include delete/edit functionality:
```jsx
const handleDeleteMessage = (id: string) => {
  setChatMessages(prev => prev.filter(m => m.id !== id));
};
```

## Performance Notes
- Chat messages stored in local state
- Editor changes tracked via callback
- Consider adding virtualization if 1000+ chat messages
- CodeMirror handles large files efficiently

## File Structure
```
src/components/codeEditor/
├── EditorLayout.tsx        # Main 30/70 split component
├── Editor.tsx              # FileTree + CodeEditor
├── CodeEditor.tsx          # CodeMirror wrapper
├── ChatArea.tsx            # Chat display component (NEW)
├── components/
│   └── FileTree.tsx        # File navigator
└── index.ts                # Exports

src/sections/project/
└── project.tsx             # Page using EditorLayout
```

## Integration Points

The EditorLayout bridges:
- **Chat System:** Display conversation + handle submissions
- **Code Editor:** File selection and editing
- **Prompt Composer:** Input and AI model selection
- **File Tree:** Navigate project structure

This creates a unified AI-powered development interface where users can converse and edit code simultaneously.
