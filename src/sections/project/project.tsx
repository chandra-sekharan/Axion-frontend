"use client";

import React, { useEffect } from "react";
import ChatArea from "@/src/components/codeEditor/ChatArea";
import Editor from "@/src/components/codeEditor/Editor";
import PromptComposer from "@/src/components/dashboard/PromptComposer";
import { useGenerateStore } from "@/store/useGenerateStore";

type ProjectViewProps = {
  projectId: string;
};

type GeneratedItem =
  | {
      type: "file";
      file: string;
      code: string;
    }
  | {
      type: "progress";
      text: string;
    }
  | {
      type: "chat";
      role: "user" | "assistant";
      text: string;
    };

const Project: React.FC<ProjectViewProps> = ({ projectId }) => {
  const {
    generatedProject,
    isLoading,
    error,
    getGeneratedProject,
    updateGeneratedProject
  } = useGenerateStore();

  useEffect(() => {
    if (!projectId) {
      return;
    }

    void getGeneratedProject(projectId);
  }, [getGeneratedProject, projectId]);

  const items = (generatedProject?.messageObjects ?? []) as unknown as GeneratedItem[];

  const handlePromptSubmit = async (prompt: string) => {
    if (!generatedProject?.project) {
      return;
    }

    await updateGeneratedProject({
      projectId: generatedProject.project.id,
      projectName: generatedProject.project.name,
      messages: [{ role: "user", content: prompt }]
    });
  };

  return (
    <div className="flex h-screen w-full bg-slate-900">
      <div className="flex w-[30%] min-w-[360px] flex-col overflow-hidden border-r border-slate-700">
        {error ? (
          <div className="border-b border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        ) : null}

        <ChatArea
  messages={
    generatedProject?.messageObjects?.filter(
      (item) => item.type === "chat" || item.type === "progress"
    ) || []
  }
  loading={isLoading}
/>

        <div className="flex-shrink-0 border-t border-slate-700 bg-slate-900 p-4">
          <PromptComposer onSubmit={handlePromptSubmit} isSubmitting={isLoading} />
        </div>
      </div>

      <div className="min-w-0 flex-1 overflow-hidden">
        <Editor items={items} />
      </div>
    </div>
  );
};

export default Project;
