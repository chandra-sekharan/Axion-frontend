"use client";

import React, { useEffect, useState } from "react";
import ChatArea from "@/src/components/codeEditor/ChatArea";
import Editor from "@/src/components/codeEditor/Editor";
import PreviewSection from "@/src/components/codeEditor/PreviewSection";
import PromptComposer from "@/src/components/dashboard/PromptComposer";
import { useGenerateStore } from "@/store/useGenerateStore";
import { useProjectStore } from "@/store/useProjectStore";
import ProjectTopBar, { WorkspaceView } from "./ProjectTopBar";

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
      type: "iframe";
      role: "user" | "assistant";
      kind: "preview-ready";
      text: string;
      url?: string;
    }
  | {
      type: "chat";
      role: "user" | "assistant";
      kind: "text" | "todos" | "agent-action" | "preview-ready";
      text?: string;
      todos?: any[];
    };

const initializedProjects = new Set<string>();
type PreviewGeneratedItem = Extract<GeneratedItem, { type: "iframe"; kind: "preview-ready" }>;

const Project: React.FC<ProjectViewProps> = ({ projectId }) => {
  const [workspaceView, setWorkspaceView] = useState<WorkspaceView>("preview");
  const { fetchProjectById } = useProjectStore();

  const {
    generatedProject,
    isLoading,
    getGeneratedProject,
    generateApplication,
    updateGeneratedProject
  } = useGenerateStore();

  useEffect(() => {
    if (!projectId) return;
    if (generatedProject?.project?._id === projectId) return;
    if (initializedProjects.has(projectId)) return;

    const init = async () => {
      initializedProjects.add(projectId);

      try {
        const projectData = await getGeneratedProject(projectId);

        if (projectData && projectData.messageObjects?.length === 0) {
          const currentprojectData = await fetchProjectById(projectId);

          if (currentprojectData) {
            await generateApplication({
              projectId: currentprojectData.id,
              projectName: currentprojectData.name,
              messages: [{ role: "user", content: currentprojectData.initialPrompt }],
            });
          }
        }
      } finally {
        initializedProjects.delete(projectId);
      }
    };

    void init();
  }, [
    fetchProjectById,
    generateApplication,
    generatedProject?.project?._id,
    getGeneratedProject,
    projectId,
  ]);

  const items = (generatedProject?.messageObjects ?? []) as unknown as GeneratedItem[];
  const chatItems = (generatedProject?.messageObjects ?? []).filter((item: any) => {
    return item.type === "chat" ;
  });
  const previewItem = [...items].reverse().find((item): item is PreviewGeneratedItem => item.type === "iframe" && item.kind === "preview-ready" && Boolean(item.url));

  const handlePromptSubmit = async (prompt: string, _model: string) => {
    if (!generatedProject?.project) {
      return;
    }


    await updateGeneratedProject({
      projectId: generatedProject.project._id,
      projectName: generatedProject.project.name,
      messages: [{ role: "user", content: prompt }]
    });
  };

  return (
    <div className="box-border h-screen overflow-hidden bg-[#111114] pt-2 pb-4 pl-2 pr-2">
      <div className="mx-auto flex h-full min-h-0 flex-col gap-[5px] overflow-hidden">
        <ProjectTopBar
          projectId={projectId}
          projectName={generatedProject?.project?.name}
          workspaceView={workspaceView}
          onViewChange={setWorkspaceView}
        />
        <div className="flex min-h-0 flex-1 gap-[5px] overflow-hidden">
        <div className="flex h-full min-h-0 w-[28%] flex-col overflow-hidden">
          <div className="min-h-0 flex-1 overflow-hidden">
            <div className="h-full min-h-0">
              <ChatArea messages={chatItems} loading={isLoading} />
            </div>
          </div>
          <div className="mt-[5px] bg-[#111114]">
            <PromptComposer
              onSubmit={handlePromptSubmit}
              isSubmitting={isLoading}
              variant="project"
              projectId={projectId}
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 basis-0 overflow-hidden">
          <div className="flex h-full min-h-0 w-full flex-col overflow-hidden rounded-[15px] border border-[#28282A] bg-[#0f1013]">
            <div className="min-h-0 flex-1 overflow-hidden">
              {workspaceView === "code" ? (
                <div className="h-full min-h-0 overflow-hidden">
                  <Editor items={items} projectId={projectId} />
                </div>
              ) : (
                <PreviewSection
                  item={previewItem}
                  projectName={generatedProject?.project?.name}
                />
              )}
            </div>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default Project;
