"use client";

import React from "react";

const ChatArea = ({ messages = [], loading = false }: any) => {
  return (
    <div className="flex-1 overflow-y-auto bg-slate-800 border-b border-slate-700">
      <div className="flex flex-col gap-4 p-4">

        {/* Empty */}
        {messages.length === 0 && !loading && (
          <div className="flex items-center justify-center h-full text-slate-400">
            <div className="text-center">
              <p className="text-sm font-medium">No messages yet</p>
              <p className="text-xs text-slate-500">
                Start by writing a prompt below
              </p>
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((item: any, index: number) => {

          // 🟢 Chat message
          if (item.type === "chat") {
            const isUser = item.role === "user";

            return (
              <div
                key={index}
                className={`flex ${isUser ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    isUser
                      ? "bg-blue-600 text-white"
                      : "bg-slate-700 text-slate-200"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">
                    {item.text}
                  </p>
                </div>
              </div>
            );
          }

          // 🟡 Progress message (tool running)
          if (item.type === "progress") {
            return (
              <div key={index} className="flex justify-start">
                <div className="bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-xs italic">
                  {item.text}
                </div>
              </div>
            );
          }

          return null;
        })}

        {/* Loading (assistant typing) */}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-700 px-4 py-2 rounded-lg">
              <div className="flex gap-2">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                <span
                  className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                  style={{ animationDelay: "0.1s" }}
                />
                <span
                  className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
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