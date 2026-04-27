
const transformToUIFormat = (data: any) => {
  return {
    ...data,
    messageObjects: data.messageObjects.map((item: any) => {
      
      let newMessage = null

      if (item.type === "progress") {
        newMessage = {
          role: "assistant",
          content: {
            type: "progress",
            text: item.content.text,
          },
        }
      }

      if (item.type === "stream") {
        if (item.content.type === "text") {
          newMessage = {
            role: "assistant",
            content: {
              type: "text",
              text: item.content.text,
            },
          }
        }

        if (item.content.type === "tool-invocation") {
          newMessage = {
            role: "assistant",
            content: {
              type: "code",
              file: item.content.args.file_path,
              code: item.content.args.content,
            },
          }
        }
      }

      return {
        projectId: data.project?.id || "",
        messages: newMessage ? [newMessage] : [],
      }
    }),
  }
}


export default transformToUIFormat