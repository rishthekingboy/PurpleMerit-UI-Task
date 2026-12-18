"use client";

import * as React from "react";
import { Calendar, Clock, Phone, Video, Wallet, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { CallRequestItem } from "@/components/bookings/types";

interface FanRequestSheetProps {
  request: CallRequestItem | null;
  onClose: () => void;
  onAccept: (id: string) => void;
  onDecline: (request: CallRequestItem) => void;
}

export function FanRequestSheet({
  request,
  onClose,
  onAccept,
  onDecline,
}: FanRequestSheetProps) {
  return (
    <DialogPrimitive.Root
      open={Boolean(request)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-150" />

        <DialogPrimitive.Content className="fixed top-0 right-0 z-50 flex h-full w-full max-w-[404px] flex-col justify-between border-l border-[#EAEAEF] bg-white shadow-[0_20px_60px_rgba(0,0,0,0.16)] outline-none data-open:animate-in data-open:slide-in-from-right data-closed:animate-out data-closed:slide-out-to-right duration-200">
          {request && (
            <>
              {/* Header */}
              <div className="border-b border-[#F1F1F3] px-6 pt-6 pb-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[13.5px] font-semibold text-[#52525B]">
                      {request.initial}
                    </span>
                    <div>
                      <DialogPrimitive.Title className="text-[15.5px] font-semibold text-[#18181B]">
                        {request.name}
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Description className="mt-0.5 text-[12px] text-[#71717A]">
                        {request.handle} · {request.fanSince}
                      </DialogPrimitive.Description>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#F4F4F5] px-2.5 py-0.5 text-[11px] font-medium text-[#52525B]">
                          {request.historyLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2.5 py-0.5 text-[11px] font-medium text-[#C2410C]">
                          <Clock className="size-3" />
                          {request.respondInLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close details panel"
                    className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
                  >
                    <X className="size-4" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <div className="flex flex-col gap-5">
                  {/* Call */}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[#EAEAEF] bg-white text-[#52525B]">
                      {request.callType === "Video" ? (
                        <Video className="size-3.5" />
                      ) : (
                        <Phone className="size-3.5" />
                      )}
                    </span>
                    <div>
                      <p className="text-[11.5px] text-[#71717A]">Call</p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-[#18181B]">
                        {request.callType} call · {request.durationLabel}
                      </p>
                    </div>
                  </div>

                  {/* When */}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[#EAEAEF] bg-white text-[#52525B]">
                      <Calendar className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[11.5px] text-[#71717A]">When</p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-[#18181B]">
                        {request.dateTimeWithTz}
                      </p>
                      {request.overlapNotice && (
                        <p className="mt-0.5 text-[11.5px] leading-[1.4] text-[#71717A]">
                          {request.overlapNotice.replace(" · ", " — ")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Payment */}
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-[#EAEAEF] bg-white text-[#52525B]">
                      <Wallet className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[11.5px] text-[#71717A]">Payment</p>
                      <p className="mt-0.5 text-[13.5px] font-semibold text-[#18181B]">
                        {request.priceLabel} paid
                      </p>
                      <p className="mt-0.5 text-[11.5px] leading-[1.4] text-[#71717A]">
                        Held safely until you accept. Refunded to{" "}
                        {request.firstName} automatically if you decline.
                      </p>
                    </div>
                  </div>

                  {/* Message */}
                  <div className="rounded-[12px] bg-[#F5F5F7] p-4">
                    <p className="text-[11.5px] font-medium text-[#71717A]">
                      Message from {request.firstName}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-[1.5] text-[#18181B]">
                      &ldquo;{request.message}&rdquo;
                    </p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-2.5 border-t border-[#F1F1F3] px-6 py-4">
                <button
                  type="button"
                  onClick={() => onDecline(request)}
                  className="h-9 cursor-pointer rounded-[8px] border border-[#FCA5A5] bg-white px-4 text-[12.5px] font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2]"
                >
                  Decline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAccept(request.id);
                    onClose();
                  }}
                  className="h-9 cursor-pointer rounded-[8px] bg-[#141416] px-5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#262629]"
                >
                  Accept
                </button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
