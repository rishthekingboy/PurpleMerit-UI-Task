"use client";

import * as React from "react";
import { Check, Wallet, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "cn";
import type { CallRequestItem } from "@/components/bookings/types";

interface DeclineRequestModalProps {
  request: CallRequestItem | null;
  onClose: () => void;
  onConfirmDecline: (payload: {
    request: CallRequestItem;
    reason: string;
    note: string;
    sendBookingLink: boolean;
  }) => void;
}

const DECLINE_REASONS = [
  "I'm not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
];

export function DeclineRequestModal({
  request,
  onClose,
  onConfirmDecline,
}: DeclineRequestModalProps) {
  const [reason, setReason] = React.useState(DECLINE_REASONS[0]);
  const [note, setNote] = React.useState("");
  const [sendBookingLink, setSendBookingLink] = React.useState(true);

  React.useEffect(() => {
    if (request) {
      setReason(DECLINE_REASONS[0]);
      setNote("");
      setSendBookingLink(true);
    }
  }, [request]);

  return (
    <DialogPrimitive.Root
      open={Boolean(request)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-150" />

        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[488px] -translate-x-1/2 -translate-y-1/2 rounded-[18px] border border-[#E5E5E7] bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.18)] outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 duration-150">
          {request && (
            <>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <DialogPrimitive.Title className="text-[17px] font-semibold tracking-[-0.015em] text-[#18181B]">
                    Decline {request.firstName}&apos;s request?
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-1 text-[12px] text-[#71717A]">
                    {request.shortDateTime} · {request.callType} ·{" "}
                    {request.durationLabel} · {request.priceLabel}
                  </DialogPrimitive.Description>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close decline modal"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Reason Pills */}
              <div className="mt-4">
                <p className="text-[12px] font-semibold text-[#18181B]">
                  Reason
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DECLINE_REASONS.map((option) => {
                    const selected = option === reason;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setReason(option)}
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors",
                          selected
                            ? "border-[#141416] bg-[#141416] text-white"
                            : "border-[#E4E4E7] bg-white text-[#3F3F46] hover:bg-[#F4F4F5]"
                        )}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Message */}
              <div className="mt-4">
                <label
                  htmlFor="decline-message"
                  className="block text-[12px] font-semibold text-[#18181B]"
                >
                  Message for {request.firstName}{" "}
                  <span className="font-normal text-[#71717A]">(optional)</span>
                </label>
                <p className="mt-0.5 text-[11.5px] text-[#71717A]">
                  {request.firstName} will see this. A short note on why helps.
                </p>

                <div className="relative mt-2">
                  <textarea
                    id="decline-message"
                    rows={3}
                    maxLength={300}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={`e.g. "So sorry ${request.firstName}, I'm travelling that day — would love to chat another time!"`}
                    className="w-full resize-none rounded-[10px] border border-[#18181B]/75 bg-white px-3.5 pt-2.5 pb-6 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none focus:border-[#18181B] focus:ring-2 focus:ring-[#18181B]/10"
                  />
                  <span className="pointer-events-none absolute right-3 bottom-2 text-[11px] text-[#A1A1AA]">
                    {note.length} / 300
                  </span>
                </div>
              </div>

              {/* Send Booking Link Checkbox */}
              <button
                type="button"
                onClick={() => setSendBookingLink((v) => !v)}
                className="mt-4 flex w-full cursor-pointer items-start gap-2.5 text-left"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                    sendBookingLink
                      ? "border-[#141416] bg-[#141416] text-white"
                      : "border-[#D4D4D8] bg-white"
                  )}
                >
                  {sendBookingLink && <Check className="size-3 stroke-[2.5]" />}
                </span>
                <span>
                  <span className="block text-[12.5px] font-semibold text-[#18181B]">
                    Send my booking link so {request.firstName} can pick another
                    time
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[#71717A]">
                    They&apos;ll see your open times for the next 30 days.
                  </span>
                </span>
              </button>

              {/* Refund Assurance Banner */}
              <div className="mt-4 flex items-center gap-2 rounded-[8px] bg-[#F5F5F7] px-3.5 py-2.5 text-[11.5px] text-[#52525B]">
                <Wallet className="size-3.5 shrink-0 text-[#71717A]" />
                <span>
                  {request.firstName} gets {request.priceLabel} back
                  automatically. The slot opens up for others.
                </span>
              </div>

              {/* Footer Actions */}
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white px-4 text-[12.5px] font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmDecline({
                      request,
                      reason,
                      note: note.trim(),
                      sendBookingLink,
                    });
                    onClose();
                  }}
                  className="h-9 cursor-pointer rounded-[8px] bg-[#DC443E] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#C63832]"
                >
                  Decline request
                </button>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
