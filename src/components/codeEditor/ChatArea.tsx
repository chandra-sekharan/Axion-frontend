"use client";

import React from "react";
import { Bot, Sparkles } from "lucide-react";

const ChatArea = ({ messages = [], loading = false }: any) => {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden border border-[#28282A] bg-[#121318]">
      <div className="border-b border-[#28282A] px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/36">
          Conversation
        </p>
        <p className="mt-1 text-sm text-white/78">Project thread</p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 py-4">
        {messages.length === 0 && !loading && (
          <div className="flex h-full min-h-[160px] items-center justify-center text-slate-400">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.04] text-white/46">
                <Sparkles size={16} />
              </div>
              <p className="text-sm font-medium text-white/76">No messages yet</p>
              <p className="mt-1 text-xs text-white/38">Start by writing a prompt below</p>
            </div>
          </div>
        )}

        {messages.map((item: any, index: number) => {
          if (item.type === "chat") {
            const isUser = item.role === "user";

            return (
              <div
                key={index}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[88%] ${
                    isUser
                      ? "bg-[#b78cff] px-3 py-2.5 text-[#1b1428]"
                      : "border border-[#28282A] bg-[#181a20] px-3 py-3 text-slate-200"
                  }`}
                >
                  {!isUser && (
                    <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/34">
                      <Bot size={12} />
                      <span>Assistant</span>
                    </div>
                  )}
                  <p
                    className={`whitespace-pre-wrap text-sm leading-6 ${
                      isUser ? "font-medium" : "text-white/80"
                    }`}
                  >
                    {item.text}
                  </p>
                </div>
              </div>
            );
          }

          if (item.type === "progress") {
            return (
              <div key={index} className="flex justify-start">
                <div className="max-w-[88%] border border-dashed border-[#3b3452] bg-[#17141f] px-3 py-2 text-xs italic text-[#cbb8f8]">
                  {item.text}
                </div>
              </div>
            );
          }

          return null;
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="border border-[#28282A] bg-[#181a20] px-3 py-2.5">
              <div className="mb-2 flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/34">
                <Bot size={12} />
                <span>Assistant</span>
              </div>
              <div className="flex gap-2">
                <span className="h-2 w-2 animate-bounce rounded-full bg-white/34" />
                <span
                  className="h-2 w-2 animate-bounce rounded-full bg-white/34"
                  style={{ animationDelay: "0.1s" }}
                />
                <span
                  className="h-2 w-2 animate-bounce rounded-full bg-white/34"
                  style={{ animationDelay: "0.2s" }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatArea;
