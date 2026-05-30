export const transformToUIFormat = (data: any) => {
  
  const messageObjects = Array.isArray(data?.messageObjects)
    ? data.messageObjects
    : []

  return messageObjects.flatMap((item: any) => {
    const role = item?.messages?.role
    const content = item?.messages?.content

    if (!content) return []

    if (item.type === "stream" && content.type === "text") {
      return [
        {
          type: "chat",
          kind: "text",
          role: role === "user" ? "user" : "assistant",
          text: content.text || "",
        },
      ]
    }

    if(item.type == "stream" && content.type === "todos"){
      return [
        {
          type: "chat",
          kind: "todos",
          role: role === "user" ? "user" : "assistant",
          todos: content.todos || [],
        },
      ]
    }

  
    if(item.type === "stream" && content.type === "agent-action"){  
      return [
        {
          type: "chat",
          kind: "agent-action",
          role: role === "user" ? "user" : "assistant",
          text: content.text || "",
        },
      ]
    }  
  
    if(item.type === "preview-read" && content.type === "preview-ready"){
      return [
        {
          type: "chat",
          kind: "preview-ready",
          role: role === "user" ? "user" : "assistant",
          url: content.url || "",
        },
      ]
    }
      
    if(item.type === "write_tool" && content.type === "file-create"){
      return content.generatedFiles.map((file: any) => ({
        type: "file",
        file: file.file_path || "",
        code: file.content || "",
      }))
    }

    return []
  })
}