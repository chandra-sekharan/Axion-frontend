const handleChunk = (chunk: any) => {
  const { type, content } = chunk

  let newMessage: any = null

  if (type === "progress") {
    newMessage = {
      role: "assistant",
      content: {
        type: "progress",
        text: content.text,
      },
    }
  }

  if (type === "stream" && content.type === "text") {
    newMessage = {
      role: "assistant",
      content: {
        type: "text",
        text: content.text,
      },
    }
  }

  if (type === "stream" && content.type === "tool-invocation") {
    newMessage = {
      role: "assistant",
      content: {
        type: "code",
        file: content.args.file_path,
        code: content.args.content,
      },
    }
  }

  if (!newMessage) return

  return newMessage;
}

export default handleChunk