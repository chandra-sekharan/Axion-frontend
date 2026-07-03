"use client";

import React, { useEffect, useRef } from "react";
import { AlertCircle, Bot, Check, ListTodo, LoaderCircle, Sparkles } from "lucide-react";

const AxionAvatar = () => (
  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-[#1c1c22]">
    <Bot className="h-3.5 w-3.5 text-white/60" />
  </div>
);

type ChatItem =
  | { type: "chat"; kind: "text"; role: "user" | "assistant"; text: string }
  | { type: "chat"; kind: "todos"; role: "user" | "assistant"; todos: any[] }
  | { type: "chat"; kind: "agent-action"; role: "user" | "assistant"; text: string }
  | { type: "chat"; kind: "error"; role: "user" | "assistant"; text: string };

const normalizeTodo = (todo: any) => {
  if (typeof todo === "string") {
    return {
      objective: todo,
      type: "todo",
    };
  }

  return {
    objective: todo?.objective || todo?.title || todo?.text || "Untitled task",
    type: todo?.type || "todo",
  };
};

const getAgentActionText = (text: string) => {
  const value = text.trim();
  const normalized = value
    .replace(/\bcreating\b/gi, "Created")
    .replace(/\bupdating\b/gi, "Updated")
    .replace(/\bediting\b/gi, "Edited")
    .replace(/\bgenerating\b/gi, "Generated");

  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

const isPendingAgentAction = (text: string) => /\b(Creating|Updating|Editing|Generating|Reading)\b/i.test(text.trim());

const ChatArea = ({ messages = [], loading = false }: { messages?: ChatItem[]; loading?: boolean }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[15px] border border-[#28282A] bg-[#111114] text-white">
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

        {messages.map((item, index) => {
          if (item.type !== "chat") {
            return null;
          }

          if (item.type === "chat" && item.role === "user") {
            return (
              <div key={index} className="flex justify-end">
                <div className="max-w-[82%] rounded-2xl rounded-br-sm border border-white/[0.08] bg-[#222226] px-3.5 py-2.5">
                  {item.kind === "todos" ? (
                    <div className="overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03]">
                      {item.todos.map((todo, idx) => {
                        const normalized = normalizeTodo(todo);
                        return (
                          <div
                            key={`${normalized.objective}-${idx}`}
                            className="flex items-center gap-2.5 border-b border-white/[0.05] px-3 py-2.5 text-left last:border-b-0"
                          >
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/[0.08] bg-white/[0.04] text-white/55">
                              <ListTodo className="h-3.5 w-3.5" />
                            </span>
                            <p className="min-w-0 text-sm text-white/88">{normalized.objective}</p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap text-sm leading-[1.65] text-white/85">{item.text}</p>
                  )}
                </div>
              </div>
            );
          }

          if (item.type === "chat" && item.role === "assistant") {
            if (item.kind === "error") {
              return (
                <div key={index} className="flex items-start gap-2.5">
                  <AxionAvatar />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/28">
                      Axion
                    </p>
                    <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm text-red-100">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                      <p className="whitespace-pre-wrap leading-[1.6]">{item.text}</p>
                    </div>
                  </div>
                </div>
              );
            }

            if (item.kind === "todos") {
              return (
                <div key={index} className="flex items-start gap-2.5">
                  <AxionAvatar />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/28">
                      Axion
                    </p>
                    <div className="overflow-hidden rounded-xl border border-[#34343A] bg-[#17171a] shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
                      {item.todos.map((todo, idx) => {
                        const normalized = normalizeTodo(todo);
                        return (
                          <div
                            key={`${normalized.objective}-${idx}`}
                            className="flex items-center gap-3 border-b border-white/[0.05] px-3.5 py-3 last:border-b-0"
                          >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-white/62">
                              <ListTodo className="h-3.5 w-3.5" />
                            </span>
                            <p className="min-w-0 text-sm font-medium text-white/88">
                              {normalized.objective}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            }

            if (item.kind === "agent-action") {
              const isPending = isPendingAgentAction(item.text);
              const actionText = isPending ? item.text.trim() : getAgentActionText(item.text);

              return (
                <div key={index} className="flex items-start gap-2.5">
                  <AxionAvatar />
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/28">
                      Axion
                    </p>
                    <div className="w-full rounded-xl border border-[#34343A] bg-[#17171a] px-3.5 py-3 shadow-[0_10px_30px_rgba(0,0,0,0.18)]">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-white/[0.03] ${
                            isPending ? "border-[#7c3aed]/30 text-[#a855f7]" : "border-white/[0.08] text-white/65"
                          }`}
                        >
                          {isPending ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="whitespace-pre-wrap text-sm font-medium leading-[1.6] text-white/84">
                            {actionText}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={index} className="flex items-start gap-2.5">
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
