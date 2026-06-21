"use client"

import { useEffect, useRef } from "react"
import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSnackbarStore, type SnackbarType } from "@/store/useSnackbarStore"

const CONFIG: Record<SnackbarType, {
  title: string
  iconBg: string
  iconShadow: string
  glowRgb: string
  cardBase: string
  progressColor: string
}> = {
  success: {
    title: "Success",
    iconBg: "#22c55e",
    iconShadow:
      "inset 0 1.5px 0 rgba(255,255,255,0.38), 0 0 0 3.5px rgba(34,197,94,0.22), 0 6px 18px rgba(34,197,94,0.5)",
    glowRgb: "34, 197, 94",
    cardBase: "#131c16",
    progressColor: "#22c55e",
  },
  error: {
    title: "Failed",
    iconBg: "#ef4444",
    iconShadow:
      "inset 0 1.5px 0 rgba(255,255,255,0.28), 0 0 0 3.5px rgba(239,68,68,0.25), 0 6px 18px rgba(239,68,68,0.5)",
    glowRgb: "239, 68, 68",
    cardBase: "#1c1313",
    progressColor: "#ef4444",
  },
}

export function Snackbar() {
  const { message, type, isVisible, duration, hide } = useSnackbarStore()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const { title, iconBg, iconShadow, glowRgb, cardBase, progressColor } = CONFIG[type]

  useEffect(() => {
    if (!isVisible) return
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(hide, duration)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [isVisible, duration, message, hide])

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        "fixed top-5 right-5 z-[200] w-[360px] max-w-[calc(100vw-40px)]",
        "transition-all duration-[400ms]",
        isVisible
          ? "opacity-100 translate-y-0"
          : "opacity-0 -translate-y-5 pointer-events-none"
      )}
      style={{
        transitionTimingFunction: isVisible ? "cubic-bezier(0.16, 1, 0.3, 1)" : "ease-in",
      }}
    >
      <div
        className="relative overflow-hidden rounded-xl"
        style={{
          background: `radial-gradient(ellipse 55% 90% at -8% 50%, rgba(${glowRgb}, 0.28) 0%, transparent 68%), ${cardBase}`,
          boxShadow: "0 0 0 1px rgba(255,255,255,0.07), 0 8px 28px rgba(0,0,0,0.6)",
        }}
      >
        <div className="flex items-center gap-4 px-5 py-[18px]">
          <div
            className="flex size-[24px] shrink-0 items-center justify-center rounded-full"
            style={{ background: iconBg, boxShadow: iconShadow }}
          >
            {type === "success"
              ? <Check className="size-[13px] text-white" strokeWidth={2.8} />
              : <X className="size-[13px] text-white" strokeWidth={2.8} />
            }
          </div>

          <div className="flex-1 min-w-0">
            <p className="font-secondary text-[14px] font-semibold text-white leading-tight">
              {title}
            </p>
            <p className="mt-[3px] font-secondary text-[12px] leading-[1.5] text-white/45">
              {message}
            </p>
          </div>

          <button
            onClick={hide}
            aria-label="Dismiss"
            className="shrink-0 flex size-[24px] items-center justify-center rounded-full text-white/25 transition-colors hover:text-white/55"
            style={{ background: "rgba(255,255,255,0.06)" }}
          >
            <X className="size-[10px]" />
          </button>
        </div>

        {isVisible && (
          <div
            className="absolute bottom-0 left-0 right-0 h-[2.5px]"
            style={{ background: "rgba(255,255,255,0.05)" }}
          >
            <div
              key={`${message}-${type}`}
              className="h-full"
              style={{
                background: progressColor,
                opacity: 0.55,
                animation: `snackbar-shrink ${duration}ms linear forwards`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
