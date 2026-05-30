"use client";

import React, { useEffect, useRef, useState } from "react";
import ChatArea from "@/src/components/codeEditor/ChatArea";
import Editor from "@/src/components/codeEditor/Editor";
import PromptComposer from "@/src/components/dashboard/PromptComposer";
import { useGenerateStore } from "@/store/useGenerateStore";
import { useProjectStore } from "@/store/useProjectStore";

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
      kind: "text" | "todos" | "agent-action";
      text?: string;
      todos?: any[];
    };

const Project: React.FC<ProjectViewProps> = ({ projectId }) => {
  const composerRef = useRef<HTMLDivElement>(null);
  const [composerHeight, setComposerHeight] = useState(0);
  const { fetchProjectById } = useProjectStore();

  const {
    generatedProject,
    isLoading,
    getGeneratedProject,
    generateApplication,
    updateGeneratedProject
  } = useGenerateStore();

  const hasGeneratedRef = useRef(false);

  useEffect(() => {
    if (!projectId) return;

    const init = async () => {
      if (hasGeneratedRef.current) return;
      hasGeneratedRef.current = true;

      const projectData = await getGeneratedProject(projectId);
       console.log("Fetched project data:", projectData);
        if (projectData && projectData?.messageObjects?.length === 0){
             const currentprojectData = await fetchProjectById(projectId);

           if(currentprojectData) {
            console.log("Current project data:", currentprojectData);
              await generateApplication({
                projectId: currentprojectData?.id,
                projectName: currentprojectData?.name,
                messages: [{ role: "user", content: currentprojectData?.initialPrompt }],
              });
            }
        }
    };

    void init();
  }, [projectId, getGeneratedProject, generateApplication]);

  useEffect(() => {
    const composerNode = composerRef.current;
    if (!composerNode) {
      return;
    }

    const updateComposerHeight = () => {
      setComposerHeight(composerNode.offsetHeight);
    };

    updateComposerHeight();

    const resizeObserver = new ResizeObserver(() => {
      updateComposerHeight();
    });

    resizeObserver.observe(composerNode);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  console.log("Generated project state:", generatedProject);

  const items = (generatedProject?.messageObjects ?? []) as unknown as GeneratedItem[];
  const chatItems = (generatedProject?.messageObjects ?? []).filter((item: any) => {
    return item.type === "chat" ;
  });

  const handlePromptSubmit = async (prompt: string, _model: string) => {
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
    <div className="box-border h-screen overflow-hidden bg-[#111114] pt-14 pb-4 pr-2">
      <div className="mx-auto flex h-full min-h-0 gap-[5px] overflow-hidden">
        <div className="relative flex h-full min-h-0 w-[28%] flex-col overflow-hidden">
          <div className="min-h-0 flex-1 overflow-hidden">
            <div className="h-full min-h-0" style={{ paddingBottom: composerHeight }}>
              <ChatArea messages={chatItems} loading={isLoading} />
            </div>
          </div>
          <div ref={composerRef} className="absolute inset-x-0 bottom-0 bg-[#111114]">
            <PromptComposer
              onSubmit={handlePromptSubmit}
              isSubmitting={isLoading}
              variant="project"
              projectId={projectId}
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 basis-0 overflow-hidden">
          <div className="h-full min-h-0 w-full overflow-hidden rounded-[15px] border border-[#28282A]">
            <Editor items={items} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Project;
