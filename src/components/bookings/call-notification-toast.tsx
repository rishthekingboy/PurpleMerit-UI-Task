"use client";

import * as React from "react";
import { Video, X } from "lucide-react";

export type GlobalCallNotificationType = "upcoming-10m" | "live-now" | null;

interface CallNotificationToastProps {
  type: GlobalCallNotificationType;
  callerName?: string;
  callerInitial?: string;
  callSummary?: string;
  onDismiss: () => void;
  onAction: () => void;
}

export function CallNotificationToast({
  type,
  callerName = "Kabir Singh",
  callerInitial = "K",
  callSummary = "Kabir Singh · Video · 30 min",
  onDismiss,
  onAction,
}: CallNotificationToastProps) {
  if (!type) return null;

  const firstName = callerName.split(" ")[0];
  const isLive = type === "live-now";

  return (
    <div
      role="dialog"
      aria-label={isLive ? "Live call notification" : "Upcoming call reminder"}
      className="fixed top-5 right-5 z-50 w-[336px] max-w-[calc(100vw-2rem)] rounded-[16px] border border-[#E5E5E7] bg-white p-4 shadow-[0_14px_38px_rgba(0,0,0,0.12)]"
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[12.5px] font-semibold text-[#52525B]">
            {callerInitial}
          </span>

          <div>
            {isLive ? (
              <p className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.06em] text-[#DC2626] uppercase">
                <span className="size-1.5 rounded-full bg-[#DC2626]" />
                LIVE NOW
              </p>
            ) : (
              <p className="text-[10px] font-semibold tracking-[0.06em] text-[#71717A] uppercase">
                STARTS IN 10 MIN
              </p>
            )}

            <p className="mt-0.5 text-[13px] leading-[1.35] font-semibold text-[#18181B]">
              {isLive
                ? `${firstName} is waiting — your call has started`
                : `Your call with ${firstName} is coming up`}
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#71717A]">{callSummary}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#A1A1AA] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onDismiss}
          className="h-8 cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white text-[12px] font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
        >
          {isLive ? "Dismiss" : "Remind me in 5 min"}
        </button>

        <button
          type="button"
          onClick={onAction}
          className={
            isLive
              ? "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#DC443E] text-[12px] font-medium text-white transition-colors hover:bg-[#C63832]"
              : "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#141416] text-[12px] font-medium text-white transition-colors hover:bg-[#262629]"
          }
        >
          <Video className="size-3.5" />
          <span>{isLive ? "Join now" : "Open lobby"}</span>
        </button>
      </div>
    </div>
  );
}
