const isLikelyFilePath = (value: string) => {
  const trimmed = value.trim();

  if (!trimmed) return false;
  if (/\r|\n/.test(trimmed)) return false;
  if (trimmed.startsWith(".") && !trimmed.includes(" ")) return true;
  if (trimmed.includes("/") || trimmed.includes("\\")) return true;

  const segments = trimmed.split(".");
  return segments.length > 1 && !trimmed.includes(" ");
};

const normalizeGeneratedFiles = (generatedFiles: any) => {
  if (Array.isArray(generatedFiles)) {
    return generatedFiles
      .map((file) => ({
        file: file?.file_path || "",
        code: file?.content || "",
      }))
      .filter((file) => isLikelyFilePath(file.file));
  }

  if (generatedFiles && typeof generatedFiles === "object") {
    return Object.entries(generatedFiles)
      .map(([filePath, fileContent]) => ({
        file: filePath,
        code: typeof fileContent === "string" ? fileContent : "",
      }))
      .filter((file) => isLikelyFilePath(file.file));
  }

  return [];
};

const handleChunk = (chunk: any) => {
  if (chunk?.type === "error") {
    return {
      type: "chat",
      kind: "error",
      role: "assistant",
      text: chunk.message || "Something went wrong. Please try again.",
    };
  }

  const { content } = chunk;

  if (content?.type === "text") {
    return {
      type: "chat",
      kind: "text",
      role: content.role === "user" ? "user" : "assistant",
      text: content.text || "",
    };
  }
  
  if (content?.type === "todos") {
    return {
      type: "chat",
      kind: "todos",
      role: content.role === "user" ? "user" : "assistant",
      todos: content.todos || [],
    };
  }

  if (content?.type === "agent-action") {
    return {
      type: "chat",
      kind: "agent-action",
      role: content.role === "user" ? "user" : "assistant",
      text: content.text || "",
    };
  }

  if (content?.type === "preview-ready") {
    return {
      type: "iframe",
      kind: "preview-ready",
      role: content.role === "user" ? "user" : "assistant",
      url: content.url || "",
    };
  }

  if (content?.type === "file-create") {
    return normalizeGeneratedFiles(content.generatedFiles).map((file) => ({
      type: "file",
      kind: "file-create",
      file: file.file,
      code: file.code,
    }));
  }


  return null;
};

export default handleChunk;
