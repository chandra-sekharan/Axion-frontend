const handleChunk = (chunk: any) => {
  const { type, content, role } = chunk;

  if (type === "chat") {
    return {
      type: "chat",
      role: chunk.role === "user" ? "user" : "assistant",
      text: chunk.text || "",
    };
  }

  if (type === "stream" && content?.type === "text") {
    return {
      type: "chat",
      role: role === "user" ? "user" : "assistant",
      text: content.text || "",
    };
  }

  if (type === "progress") {
    return {
      type: "progress",
      text: content?.text || "",
    };
  }

  if (
    type === "tool-invocation" ||
    (type === "stream" && content?.type === "tool-invocation")
  ) {
    return {
      type: "file",
      file: content?.args?.file_path || "",
      code: content?.args?.content || "",
    };
  }

  return null;
};

export default handleChunk;