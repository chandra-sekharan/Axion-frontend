"use client";

import React from "react";

export type PreviewItem = {
  type: "iframe";
  role: "user" | "assistant";
  kind: "preview-ready";
  url?: string;
};

interface PreviewSectionProps {
  item?: PreviewItem;
}


const PreviewSection: React.FC<PreviewSectionProps> = ({ item }) => {

  const previewUrl = item?.url ?? "";

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#111217]">
      <div className="border-b border-[#28282A] px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
          Preview
        </p>
        <p className="mt-1 truncate text-xs text-white/35">
          {previewUrl || "Preview URL not available yet"}
        </p>
      </div>

      <div className="min-h-0 flex-1 p-4">
        {previewUrl ? (
          <div className="h-full overflow-hidden rounded-[14px] border border-[#28282A] bg-black">
            <iframe
              src={previewUrl}
              title="Project preview"
              className="h-full w-full bg-white"
            />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center rounded-[14px] border border-dashed border-[#2d2f35] bg-[#16171b]">
            <div className="text-center">
              <p className="text-sm font-medium text-white/80">Preview is not ready</p>
              <p className="mt-1 text-xs text-white/40">
                Wait for the preview URL, then open this tab again.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewSection;
