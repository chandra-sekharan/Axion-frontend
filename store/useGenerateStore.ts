import { create } from 'zustand';
import { useUserStore } from './useUserStore';
import handleChunk from '../lib/handleChunk';
import { transformToUIFormat } from '@/lib/handleTransform';

type User = {
  id: string;
  username: string;
  email: string;
};

type Project = {
  _id: string;
  name: string;
  user: User;
  initialPrompt: string;
  projectModel: string;
};

const asMessageArray = (value: any) => Array.isArray(value) ? value : [value];

type generatedProjectState = {
    isLoading: boolean;
    error: string | null;
    generatedProject: {
        user: User;
        project: Project;
        messageObjects: any;
    } | null;
  getGeneratedProject: (projectId: string) => Promise<generatedProjectState['generatedProject']>
  generateApplication: ({ projectId , projectName ,  messages }: { projectId: string; projectName: string; messages: { role: string; content: any }[]}) => Promise<void>
  updateGeneratedProject: ({ projectId, projectName, messages }: { projectId: string; projectName: string; messages: { role: string; content: any }[] }) => Promise<void>
  updateFileInMessages: (filePath: string, code: string) => void
}            


export const useGenerateStore = create<generatedProjectState>((set) =>({

    isLoading: false,
    error: null,
    generatedProject: null,
    
     getGeneratedProject: async (projectId) => {
        try {
          set({ isLoading: true, error: null })
          const token = useUserStore.getState().token
          const userId = useUserStore.getState().user?.id
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/${projectId}/${userId}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          })

          const data = await res.json()
          const formattedData = transformToUIFormat(data)
          console.log(formattedData);
          set({ 
            generatedProject: {
              project: data.project,
              user: data.user,
              messageObjects: formattedData,
            },
            isLoading: false 
          })
          return {
            project: data.project,
            user: data.user,
            messageObjects: formattedData,
          }
        } catch (err) {
          console.error(err)
          set({ error: 'Failed to generate project', isLoading: false })
          return null
        }
      },


     generateApplication: async ({ projectId, projectName, messages }) => {
        try {
          set({ isLoading: true })

          const userContent = messages.find((m) => m.role === "user")?.content ?? "";
          set((state) => ({
            generatedProject: {
              ...state.generatedProject!,
              messageObjects: [
                ...state.generatedProject!.messageObjects,
                { id: `user-${Date.now()}`, type: "chat", kind: "text", role: "user", text: String(userContent) },
              ],
            },
          }));

          const token = useUserStore.getState().token
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/generate`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ projectId, projectName, messages }),
          })

          const reader:any = res.body?.getReader()
          const decoder = new TextDecoder()
          let buffer = ""
          while (true) {
            const { done, value } = await reader.read()
            if (done) break
            buffer += decoder.decode(value, { stream: true })
            const parts = buffer.split("\n")
            for (let i = 0; i < parts.length - 1; i++) {
              const chunk = JSON.parse(parts[i])
              const formattedMessage = handleChunk(chunk);
              const isUserEcho = formattedMessage && !Array.isArray(formattedMessage) && (formattedMessage as any).role === "user";
              if (formattedMessage && !isUserEcho) {

                set((state) => {
                  const messages = [...state.generatedProject!.messageObjects];
                  const nextMessages = asMessageArray(formattedMessage);

                  // only update when messageId exists
                  if (chunk.messageId) {
                    nextMessages.forEach((message, offset) => {
                      const messageKey = `${chunk.messageId}:${offset}`;
                      const index = messages.findIndex(
                        (msg: any) => msg.id === messageKey
                      );

                      const newMessage = {
                        id: messageKey,
                        ...message,
                      };

                      if (index !== -1) {
                        messages[index] = newMessage;
                      } else {
                        messages.push(newMessage);
                      }
                    });

                  } else {
                    messages.push(...nextMessages);
                  }

                  return {
                    generatedProject: {
                      ...state.generatedProject!,
                      messageObjects: messages,
                    },
                  };

                });

              }
            }
            buffer = parts[parts.length - 1]
          }
          set({ isLoading: false })
        } catch (err) {
          set({ error: "Streaming failed", isLoading: false })
        }
      },

      updateGeneratedProject: async ({ projectId, projectName, messages }) => {
        try {
          set({ isLoading: true, error: null });

          const userContent = messages.find((m) => m.role === "user")?.content ?? "";
          set((state) => ({
            generatedProject: {
              ...state.generatedProject!,
              messageObjects: [
                ...state.generatedProject!.messageObjects,
                { id: `user-${Date.now()}`, type: "chat", kind: "text", role: "user", text: String(userContent) },
              ],
            },
          }));

          const token = useUserStore.getState().token;

          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/v1/project/update`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                projectId,
                projectName,
                messages,
              }),
            }
          );

          const reader: any = res.body?.getReader();
          const decoder = new TextDecoder();

          let buffer = "";

          while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const parts = buffer.split("\n");

            for (let i = 0; i < parts.length - 1; i++) {

              if (!parts[i].trim()) continue;

              const chunk = JSON.parse(parts[i]);

              const formattedMessage = handleChunk(chunk);

              const isUserEcho = formattedMessage && !Array.isArray(formattedMessage) && (formattedMessage as any).role === "user";

              if (formattedMessage && !isUserEcho) {

                set((state) => {
                  const messages = [...state.generatedProject!.messageObjects];
                  const nextMessages = asMessageArray(formattedMessage);

                  if (chunk.messageId) {
                    nextMessages.forEach((message, offset) => {
                      const messageKey = `${chunk.messageId}:${offset}`;
                      const index = messages.findIndex((msg: any) => msg.id === messageKey);
                      const newMessage = { id: messageKey, ...message };
                      if (index !== -1) {
                        messages[index] = newMessage;
                      } else {
                        messages.push(newMessage);
                      }
                    });
                  } else {
                    messages.push(...nextMessages);
                  }

                  return {
                    generatedProject: {
                      ...state.generatedProject!,
                      messageObjects: messages,
                    },
                  };
                });

              }
            }

            buffer = parts[parts.length - 1];
          }

          set({ isLoading: false });

        } catch (err) {
          console.error(err);

          set({
            error: "Project update failed",
            isLoading: false,
          });
        }
      },

      updateFileInMessages: (filePath, code) => {
        set((state) => {
          if (!state.generatedProject) return state;
          const messages: any[] = state.generatedProject.messageObjects;
          // Find the last message for this file (fileMap uses last-wins)
          let lastIndex = -1;
          messages.forEach((msg, i) => {
            if (msg.type === "file" && msg.file === filePath) lastIndex = i;
          });
          if (lastIndex === -1) return state;
          const updated = [...messages];
          updated[lastIndex] = { ...updated[lastIndex], code };
          return {
            generatedProject: { ...state.generatedProject, messageObjects: updated },
          };
        });
      },
}))

