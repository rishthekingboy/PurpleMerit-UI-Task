"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

export type UnsavedModalMode = "leave" | "switch-tab" | null;

interface UnsavedChangesModalProps {
  mode: UnsavedModalMode;
  onDiscard: () => void;
  onSaveAndContinue: () => void;
  onStay: () => void;
}

export function UnsavedChangesModal({
  mode,
  onDiscard,
  onSaveAndContinue,
  onStay,
}: UnsavedChangesModalProps) {
  const isSwitchTab = mode === "switch-tab";

  return (
    <DialogPrimitive.Root
      open={Boolean(mode)}
      onOpenChange={(open) => {
        if (!open) onStay();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-150" />

        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[392px] -translate-x-1/2 -translate-y-1/2 rounded-[16px] border border-[#E5E5E7] bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.18)] outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 duration-150">
          <DialogPrimitive.Title className="text-[16px] font-semibold tracking-[-0.015em] text-[#18181B]">
            Save changes to availability?
          </DialogPrimitive.Title>

          <DialogPrimitive.Description className="mt-1.5 text-[12.5px] leading-[1.45] text-[#71717A]">
            {isSwitchTab
              ? "You changed your weekly hours. Save them before you switch to Pricing, or they'll be lost."
              : "You changed your weekly hours. If you leave now, these changes won't be saved."}
          </DialogPrimitive.Description>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onDiscard}
              className="h-9 cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white text-[12.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={onSaveAndContinue}
              className="h-9 cursor-pointer rounded-[8px] bg-[#141416] text-[12.5px] font-medium text-white transition-colors hover:bg-[#262629]"
            >
              {isSwitchTab ? "Save availability" : "Save and leave"}
            </button>
          </div>

          <div className="mt-3.5 text-center">
            <button
              type="button"
              onClick={onStay}
              className="cursor-pointer text-[12px] font-semibold text-[#18181B] transition-opacity hover:underline"
            >
              {isSwitchTab ? "Stay on Availability" : "Keep editing"}
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
