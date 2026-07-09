"use client";

import React, { useEffect, useState } from "react";
import { ArrowUpRight, LoaderCircle, RefreshCw } from "lucide-react";

export type PreviewItem = {
  type: "iframe";
  role: "user" | "assistant";
  kind: "preview-ready";
  url?: string;
};

interface PreviewSectionProps {
  item?: PreviewItem;
  projectName?: string;
}


const PreviewSection: React.FC<PreviewSectionProps> = ({ item, projectName }) => {
  const previewUrl = item?.url ?? "";
  const [iframeKey, setIframeKey] = useState(0);
  const [isPreviewLoading, setIsPreviewLoading] = useState(true);

  useEffect(() => {
    setIsPreviewLoading(true);
  }, [previewUrl, iframeKey]);

  const handleRefresh = () => {
    if (!previewUrl) return;
    setIframeKey((current) => current + 1);
  };

  const handleOpenPreview = () => {
    if (!previewUrl || typeof window === "undefined") return;
    window.open(previewUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#111217]">
      <div className="grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 border-b border-[#28282A] px-4">
        <div className="min-w-0 justify-self-start">
          <p className="font-primary truncate text-sm font-semibold text-[#dedbdb]">
            {projectName || "Project Preview"}
          </p>
        </div>

        <div className="flex justify-center">
          <div className="flex h-9 w-[400px] max-w-full items-center rounded-[10px] border border-[#30303a] bg-[#181920] px-3">
            <input
              type="text"
              value={previewUrl || "Preview URL not available yet"}
              readOnly
              aria-label="Preview URL"
              className="font-secondary w-full truncate bg-transparent text-xs text-white/70 outline-none placeholder:text-white/35"
            />
          </div>
        </div>

        <div className="flex items-center justify-self-end gap-1.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={!previewUrl}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-white/55 transition hover:border-[#2b2d34] hover:bg-white/[0.04] hover:text-white/88 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Refresh preview"
            title="Refresh preview"
          >
            <RefreshCw size={15} />
          </button>

          <button
            type="button"
            onClick={handleOpenPreview}
            disabled={!previewUrl}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-transparent text-white/55 transition hover:border-[#2b2d34] hover:bg-white/[0.04] hover:text-white/88 disabled:cursor-not-allowed disabled:opacity-35"
            aria-label="Open preview in new tab"
            title="Open preview in new tab"
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 p-2">
        {previewUrl ? (
          <div className="relative h-full overflow-hidden rounded-[14px] border border-[#28282A] bg-black">
            {isPreviewLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#111217]">
                <div className="flex flex-col items-center gap-3">
                  <LoaderCircle size={22} className="animate-spin text-white/45" />
                  <p className="text-xs text-white/35">Loading preview...</p>
                </div>
              </div>
            )}
            <iframe
              key={iframeKey}
              src={previewUrl}
              title="Project preview"
              onLoad={() => setIsPreviewLoading(false)}
              className="h-full w-full bg-white"
            />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center rounded-[14px] border border-dashed border-[#2d2f35] bg-[#16171b]">
            <div className="flex flex-col items-center gap-4 text-center">
              <img
                src="/logo.png"
                alt="Axion"
                className="h-12 w-12 object-contain opacity-30"
              />
              <div>
                <p className="text-sm font-medium text-white/60">Preview not ready</p>
                <p className="mt-1 text-xs text-white/30">
                  The preview will appear here once generation completes.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PreviewSection;
