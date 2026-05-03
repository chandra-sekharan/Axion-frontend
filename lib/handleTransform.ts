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
          role: role === "user" ? "user" : "assistant",
          text: content.text || "",
        },
      ]
    }

    if (item.type === "progress") {
      return [
        {
          type: "progress",
          text: content.text || "",
        },
      ]
    }

    if (
      item.type === "tool-invocation" ||
      content.type === "tool-invocation"
    ) {
      return [
        {
          type: "file",
          file: content?.args?.file_path || "",
          code: content?.args?.content || "",
        },
      ]
    }

    return []
  })
}