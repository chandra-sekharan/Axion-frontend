"use client";

import React, { useEffect, useRef } from "react";
import { Bot, FileCode2, FileJson2, FileText, Folder, Sparkles } from "lucide-react";

const AxionAvatar = () => (
  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#1c1c22]">
    <Bot className="h-3.5 w-3.5 text-white/60" />
  </div>
);

const extractFilePath = (text: string): string => {
  const match = text.match(/generating\s+(.+)/i);
  return match ? match[1].trim() : text.trim();
};

const FileIcon = ({ path }: { path: string }) => {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  const cls = "h-3 w-3";
  if (["ts", "tsx", "js", "jsx"].includes(ext)) return <FileCode2 className={cls} />;
  if (["json", "yaml", "yml", "toml"].includes(ext)) return <FileJson2 className={cls} />;
  if (!ext || path.endsWith("/")) return <Folder className={cls} />;
  return <FileText className={cls} />;
};

type ChatItem =
  | { type: "chat"; role: "user" | "assistant"; text: string }
  | { type: "progress"; text: string };

type ProgressGroup = { kind: "progress-group"; items: { text: string }[] };
type SingleItem = { kind: "single"; item: ChatItem };
type RenderGroup = (ProgressGroup | SingleItem) & { id: number };

const groupMessages = (messages: ChatItem[]): RenderGroup[] => {
  const groups: RenderGroup[] = [];
  let i = 0;
  while (i < messages.length) {
    if (messages[i].type === "progress") {
      const batch: { text: string }[] = [];
      while (i < messages.length && messages[i].type === "progress") {
        batch.push({ text: (messages[i] as any).text });
        i++;
      }
      groups.push({ kind: "progress-group", items: batch, id: i });
    } else {
      groups.push({ kind: "single", item: messages[i], id: i });
      i++;
    }
  }
  return groups;
};

const ChatArea = ({ messages = [], loading = false }: { messages?: ChatItem[]; loading?: boolean }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const groups = groupMessages(messages);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden border border-[#28282A] bg-[#111114] text-white">
      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-[#28282A] px-4 py-3">
        <AxionAvatar />
        <div>
          <p className="text-sm font-medium text-white">Axion</p>
          <p className="text-[11px] text-white/36">AI Assistant</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5">
        {messages.length === 0 && !loading && (
          <div className="flex h-full min-h-[160px] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04]">
                <Sparkles size={15} className="text-white/36" />
              </div>
              <p className="text-sm font-medium text-white/50">No messages yet</p>
              <p className="mt-1 text-xs text-white/28">Start by writing a prompt below</p>
            </div>
          </div>
        )}

        {groups.map((group) => {
          if (group.kind === "progress-group") {
            return (
              <div key={group.id} className="flex items-start gap-2.5">
                <AxionAvatar />
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-white/28">
                    Axion
                  </p>
                  <div className="overflow-hidden rounded-lg border border-white/[0.07] bg-[#17171a]">
                    <div className="border-b border-white/[0.05] px-3 py-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/25">
                        Generating files
                      </p>
                    </div>
                    <div className="divide-y divide-white/[0.04]">
                      {group.items.map((prog, idx) => {
                        const filePath = extractFilePath(prog.text);
                        return (
                          <div key={idx} className="flex items-center gap-3 px-3 py-2">
                            <span className="relative flex h-1.5 w-1.5 shrink-0">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/20" />
                              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white/32" />
                            </span>
                            <span className="shrink-0 text-white/30">
                              <FileIcon path={filePath} />
                            </span>
                            <code className="truncate font-mono text-[11.5px] text-white/60">
                              {filePath}
                            </code>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          }

          const { item } = group;

          if (item.type === "chat" && item.role === "user") {
            return (
              <div key={group.id} className="flex justify-end">
                <div className="max-w-[82%] rounded-2xl rounded-br-sm border border-white/[0.08] bg-[#222226] px-3.5 py-2.5">
                  <p className="whitespace-pre-wrap text-sm leading-[1.65] text-white/85">{item.text}</p>
                </div>
              </div>
            );
          }

          if (item.type === "chat" && item.role === "assistant") {
            return (
              <div key={group.id} className="flex items-start gap-2.5">
                <AxionAvatar />
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/28">
                    Axion
                  </p>
                  <p className="whitespace-pre-wrap text-sm leading-[1.7] text-white/78">{item.text}</p>
                </div>
              </div>
            );
          }

          return null;
        })}

        {/* Thinking indicator */}
        {loading && (
          <div className="flex items-start gap-2.5">
            <AxionAvatar />
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/28">
                Axion
              </p>
              <div className="flex items-center gap-2">
                <span className="animate-pulse text-sm text-white/38">Thinking</span>
                <span className="flex items-center gap-[3px] pb-px">
                  <span
                    className="h-[3px] w-[3px] animate-bounce rounded-full bg-white/26"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="h-[3px] w-[3px] animate-bounce rounded-full bg-white/26"
                    style={{ animationDelay: "160ms" }}
                  />
                  <span
                    className="h-[3px] w-[3px] animate-bounce rounded-full bg-white/26"
                    style={{ animationDelay: "320ms" }}
                  />
                </span>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default ChatArea;
