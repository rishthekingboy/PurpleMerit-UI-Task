"use client";

import * as React from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  CircleDollarSign,
  Globe,
  Phone,
  Plus,
  Shield,
  Video,
  X,
} from "lucide-react";
import { cn } from "cn";
import { AddUnavailableModal } from "@/components/bookings/add-unavailable-modal";
import {
  UnsavedChangesModal,
  type UnsavedModalMode,
} from "@/components/bookings/unsaved-changes-modal";
import {
  type BookingRules,
  DAYS_OF_WEEK,
  type DayName,
  formatSlotRange,
  RECOMMENDED_BOOKING_RULES,
  serializeSlots,
  SHORT_DAY_NAMES,
  TIME_OPTIONS,
  timeToMinutes,
  type TimeSlot,
  type UnavailableRange,
  type WeeklySchedule,
} from "@/components/bookings/types";

interface AvailabilityViewProps {
  schedule: WeeklySchedule;
  unavailableRanges: UnavailableRange[];
  bookingRules: BookingRules;
  timezone: string;
  bookingSlug: string;
  onChangeSchedule: (next: WeeklySchedule) => void;
  onChangeUnavailable: (next: UnavailableRange[]) => void;
  onChangeRules: (next: BookingRules) => void;
  onChangeTimezone: (next: string) => void;
  onDirtyChange?: (dirty: boolean) => void;
  pendingExternalLeave?: boolean;
  onClearExternalLeave?: () => void;
  onConfirmExternalLeave?: () => void;
  onBack: () => void;
  onSaved: () => void;
}

const TIMEZONES = [
  "Asia/Kolkata (IST)",
  "America/New_York (EST)",
  "America/Los_Angeles (PST)",
  "Europe/London (GMT)",
  "Asia/Dubai (GST)",
];

const BREAK_OPTIONS = ["0 min", "15 min", "30 min", "45 min"];
const NOTICE_OPTIONS = ["2 hours", "12 hours", "24 hours", "48 hours"];
const WINDOW_OPTIONS = [
  "7 days ahead",
  "14 days ahead",
  "30 days ahead",
  "60 days ahead",
];

function isTimeInUse(time: string, slots: TimeSlot[]): boolean {
  const mins = timeToMinutes(time);
  return slots.some((slot) => {
    const start = timeToMinutes(slot.start);
    const end = timeToMinutes(slot.end);
    return mins >= start && mins <= end;
  });
}

export function AvailabilityView({
  schedule,
  unavailableRanges,
  bookingRules,
  timezone,
  bookingSlug,
  onChangeSchedule,
  onChangeUnavailable,
  onChangeRules,
  onChangeTimezone,
  onDirtyChange,
  pendingExternalLeave = false,
  onClearExternalLeave,
  onConfirmExternalLeave,
  onBack,
  onSaved,
}: AvailabilityViewProps) {
  const [activeTab, setActiveTab] = React.useState<"availability" | "pricing">(
    "availability"
  );
  const [isDirty, setIsDirty] = React.useState(false);
  const [saveState, setSaveState] = React.useState<"idle" | "saving" | "saved">(
    "idle"
  );
  const [showSavedToast, setShowSavedToast] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  // Snapshot of last saved values so "Discard" cleanly restores them
  const savedSnapshotRef = React.useRef({
    schedule,
    unavailableRanges,
    bookingRules,
    timezone,
  });

  // C41 / C42 Unsaved changes modal state
  const [unsavedModalMode, setUnsavedModalMode] =
    React.useState<UnsavedModalMode>(null);
  const pendingActionRef = React.useRef<(() => void) | null>(null);

  // C25 inline add-hours state
  const [addingDay, setAddingDay] = React.useState<DayName | null>(null);
  const [draftStart, setDraftStart] = React.useState("7:00 PM");
  const [draftEnd, setDraftEnd] = React.useState("9:00 PM");
  const [openTimeMenu, setOpenTimeMenu] = React.useState<
    "start" | "end" | null
  >(null);

  // C26 / C26b copy-hours popover state
  const [copySourceDay, setCopySourceDay] = React.useState<DayName | null>(
    null
  );
  const [copyTargets, setCopyTargets] = React.useState<Set<DayName>>(new Set());

  // C27 unavailable modal state
  const [unavailableModalOpen, setUnavailableModalOpen] = React.useState(false);

  // Pricing tab simple local state
  const [videoPrice, setVideoPrice] = React.useState("1500");
  const [voicePrice, setVoicePrice] = React.useState("800");

  React.useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  // If parent sidebar triggers navigation while dirty, show C41 modal
  React.useEffect(() => {
    if (pendingExternalLeave && isDirty) {
      pendingActionRef.current = () => onConfirmExternalLeave?.();
      setUnsavedModalMode("leave");
    }
  }, [pendingExternalLeave, isDirty, onConfirmExternalLeave]);

  // Close popovers on outside click
  const popoverRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setCopySourceDay(null);
      }
    }
    if (copySourceDay) {
      document.addEventListener("mousedown", handleOutside);
      return () => document.removeEventListener("mousedown", handleOutside);
    }
  }, [copySourceDay]);

  function markDirty() {
    setIsDirty(true);
    setSaveState("idle");
  }

  function restoreSnapshot() {
    const snap = savedSnapshotRef.current;
    onChangeSchedule(snap.schedule);
    onChangeUnavailable(snap.unavailableRanges);
    onChangeRules(snap.bookingRules);
    onChangeTimezone(snap.timezone);
    setIsDirty(false);
    setSaveState("idle");
  }

  function commitSave(afterSave?: () => void) {
    setSaveState("saving");
    window.setTimeout(() => {
      savedSnapshotRef.current = {
        schedule,
        unavailableRanges,
        bookingRules,
        timezone,
      };
      setSaveState("saved");
      setIsDirty(false);
      onSaved();
      if (afterSave) {
        afterSave();
      } else {
        setShowSavedToast(true);
        window.setTimeout(() => {
          setShowSavedToast(false);
        }, 4000);
      }
    }, 650);
  }

  function handleBackClick() {
    if (isDirty) {
      pendingActionRef.current = onBack;
      setUnsavedModalMode("leave");
      return;
    }
    onBack();
  }

  function handleTabClick(nextTab: "availability" | "pricing") {
    if (nextTab === activeTab) return;
    if (activeTab === "availability" && isDirty) {
      pendingActionRef.current = () => setActiveTab(nextTab);
      setUnsavedModalMode("switch-tab");
      return;
    }
    setActiveTab(nextTab);
  }

  function toggleDay(day: DayName) {
    const current = schedule[day];
    const nextEnabled = !current.enabled;
    const nextSlots =
      nextEnabled && current.slots.length === 0
        ? [{ id: `${day}-${Date.now()}`, start: "10:00 AM", end: "6:00 PM" }]
        : current.slots;

    onChangeSchedule({
      ...schedule,
      [day]: { enabled: nextEnabled, slots: nextSlots },
    });
    markDirty();
  }

  function removeSlot(day: DayName, slotId: string) {
    const remaining = schedule[day].slots.filter((s) => s.id !== slotId);
    onChangeSchedule({
      ...schedule,
      [day]: {
        enabled: remaining.length > 0,
        slots: remaining,
      },
    });
    markDirty();
  }

  function startAddingSlot(day: DayName) {
    setCopySourceDay(null);
    setAddingDay(day);
    setDraftStart("7:00 PM");
    setDraftEnd("9:00 PM");
    setOpenTimeMenu("start");
  }

  function confirmAddSlot(day: DayName) {
    if (timeToMinutes(draftEnd) <= timeToMinutes(draftStart)) return;
    const nextSlots = [
      ...schedule[day].slots,
      { id: `${day}-${Date.now()}`, start: draftStart, end: draftEnd },
    ].sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    onChangeSchedule({
      ...schedule,
      [day]: { enabled: true, slots: nextSlots },
    });
    setAddingDay(null);
    setOpenTimeMenu(null);
    markDirty();
  }

  function openCopyPopover(day: DayName) {
    setAddingDay(null);
    setOpenTimeMenu(null);
    const sourceKey = serializeSlots(schedule[day].slots);

    const defaults = new Set<DayName>();
    DAYS_OF_WEEK.forEach((other) => {
      if (other === day) return;
      const otherSchedule = schedule[other];
      const sameHours =
        otherSchedule.enabled &&
        serializeSlots(otherSchedule.slots) === sourceKey;
      if (!sameHours && other !== "Sunday") {
        defaults.add(other);
      }
    });

    if (day === "Monday" && defaults.has("Saturday") && defaults.size > 4) {
      defaults.delete("Saturday");
    }

    setCopyTargets(defaults);
    setCopySourceDay(day);
  }

  function toggleCopyTarget(day: DayName) {
    setCopyTargets((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  }

  function applyCopyHours() {
    if (!copySourceDay || copyTargets.size === 0) return;
    const source = schedule[copySourceDay];
    const nextSchedule = { ...schedule };
    copyTargets.forEach((target) => {
      nextSchedule[target] = {
        enabled: source.enabled,
        slots: source.slots.map((s, idx) => ({
          ...s,
          id: `${target}-copy-${Date.now()}-${idx}`,
        })),
      };
    });
    onChangeSchedule(nextSchedule);
    setCopySourceDay(null);
    markDirty();
  }

  function handleSaveAvailability() {
    if (!isDirty || saveState === "saving") return;
    commitSave();
  }

  function handleCopyBookingUrl() {
    const url = `https://creator.link/${bookingSlug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  }

  function getCopyButtonLabel() {
    if (copyTargets.size === 0) return "Copy hours";
    if (copyTargets.size === 1) {
      const onlyDay = Array.from(copyTargets)[0];
      return `Copy to ${onlyDay}`;
    }
    return `Copy to ${copyTargets.size} days`;
  }

  return (
    <div className="relative min-h-screen px-4 py-6 pb-28 sm:px-6 md:px-10 md:py-7 md:pb-24">
      <div className="mx-auto max-w-[1040px]">
        {/* Back link (guarded by C41 Unsaved Changes modal) */}
        <button
          type="button"
          onClick={handleBackClick}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-medium text-[#71717A] transition-colors hover:text-[#18181B]"
        >
          <ArrowLeft className="size-3.5" />
          <span>Bookings</span>
        </button>

        {/* Page Header */}
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-[24px] leading-[1.2] font-bold tracking-[-0.02em] text-[#18181B]">
              Availability &amp; pricing
            </h1>
            <p className="mt-1 text-[13px] text-[#71717A]">
              Set when people can book you, and what your calls cost.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Timezone Selector */}
            <div className="relative flex items-center">
              <Globe className="pointer-events-none absolute left-3 size-3.5 text-[#71717A]" />
              <select
                value={timezone}
                onChange={(e) => {
                  onChangeTimezone(e.target.value);
                  markDirty();
                }}
                aria-label="Timezone"
                className="h-9 cursor-pointer appearance-none rounded-[8px] border border-[#E4E4E7] bg-white pr-8 pl-8 text-[12.5px] font-medium text-[#27272A] outline-none hover:border-[#D4D4D8] focus:border-[#18181B]"
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 size-3.5 text-[#71717A]" />
            </div>

            {/* Save Availability CTA */}
            <button
              type="button"
              disabled={!isDirty || saveState === "saving"}
              onClick={handleSaveAvailability}
              className={cn(
                "h-9 min-w-[126px] rounded-[8px] px-4 text-[12.5px] font-medium transition-colors",
                saveState === "saving"
                  ? "cursor-wait bg-[#27272A] text-white"
                  : isDirty
                    ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                    : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
              )}
            >
              {saveState === "saving" ? "Saving..." : "Save availability"}
            </button>
          </div>
        </div>

        {/* Segmented Tabs: Availability | Pricing (C41 & C42) */}
        <div className="mt-4 inline-flex items-center rounded-[10px] border border-[#EAEAEF] bg-[#F5F5F7] p-1">
          <button
            type="button"
            onClick={() => handleTabClick("availability")}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[12.5px] font-medium transition-colors",
              activeTab === "availability"
                ? "bg-[#141416] text-white shadow-xs"
                : "text-[#52525B] hover:text-[#18181B]"
            )}
          >
            <Calendar className="size-3.5" />
            <span>Availability</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabClick("pricing")}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[7px] px-3.5 text-[12.5px] font-medium transition-colors",
              activeTab === "pricing"
                ? "bg-[#141416] text-white shadow-xs"
                : "text-[#52525B] hover:text-[#18181B]"
            )}
          >
            <CircleDollarSign className="size-3.5" />
            <span>Pricing</span>
          </button>
        </div>

        {activeTab === "pricing" ? (
          /* Clean Pricing Tab Matching Design System */
          <div className="mt-6 max-w-[680px] rounded-[16px] border border-[#E5E5E7] bg-white p-6">
            <h2 className="text-[15px] font-semibold text-[#18181B]">
              1:1 Call pricing
            </h2>
            <p className="mt-1 text-[12.5px] text-[#71717A]">
              Set rates for fan video and voice calls. You approve every request
              before payment is captured.
            </p>

            <div className="mt-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#EAEAEF] p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#F4F4F5] text-[#18181B]">
                    <Video className="size-4" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#18181B]">
                      Video call · 30 min
                    </p>
                    <p className="text-[12px] text-[#71717A]">
                      Face-to-face 1:1 session
                    </p>
                  </div>
                </div>
                <div className="relative w-32">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] font-medium text-[#71717A]">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={videoPrice}
                    onChange={(e) => setVideoPrice(e.target.value)}
                    className="h-9 w-full rounded-[8px] border border-[#E4E4E7] pr-3 pl-7 text-[13.5px] font-semibold text-[#18181B] outline-none focus:border-[#18181B]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-[12px] border border-[#EAEAEF] p-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-[8px] bg-[#F4F4F5] text-[#18181B]">
                    <Phone className="size-4" />
                  </span>
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#18181B]">
                      Voice call · 15 min
                    </p>
                    <p className="text-[12px] text-[#71717A]">
                      Quick audio Q&amp;A session
                    </p>
                  </div>
                </div>
                <div className="relative w-32">
                  <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] font-medium text-[#71717A]">
                    ₹
                  </span>
                  <input
                    type="number"
                    value={voicePrice}
                    onChange={(e) => setVoicePrice(e.target.value)}
                    className="h-9 w-full rounded-[8px] border border-[#E4E4E7] pr-3 pl-7 text-[13.5px] font-semibold text-[#18181B] outline-none focus:border-[#18181B]"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Availability Tab: Main 2-Column Layout */
          <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_320px]">
            {/* Left Card: Weekly Hours */}
            <section className="rounded-[16px] border border-[#E5E5E7] bg-white p-4 sm:p-6">
              <h2 className="text-[15px] font-semibold text-[#18181B]">
                Weekly hours
              </h2>
              <p className="mt-1 text-[12.5px] leading-[1.5] text-[#71717A]">
                Set when you&apos;re free. Fans and brands book from these hours
                — you approve every request. Brand calls follow your AI
                agent&apos;s hours while it&apos;s on.
              </p>

              <div className="mt-5 divide-y divide-[#F1F1F3]">
                {DAYS_OF_WEEK.map((day) => {
                  const dayData = schedule[day];
                  const isAddingHere = addingDay === day;
                  const isCopyingHere = copySourceDay === day;

                  const sourceKey = serializeSlots(dayData.slots);
                  const matchingDays = isCopyingHere
                    ? DAYS_OF_WEEK.filter(
                        (other) =>
                          other !== day &&
                          schedule[other].enabled &&
                          serializeSlots(schedule[other].slots) === sourceKey
                      )
                    : [];

                  return (
                    <div
                      key={day}
                      className="relative flex flex-wrap items-start justify-between gap-3 py-3.5 first:pt-2"
                    >
                      <div className="flex flex-1 flex-wrap items-start gap-3">
                        {/* Checkbox + Day Name */}
                        <button
                          type="button"
                          onClick={() => toggleDay(day)}
                          className="mt-1 flex w-[112px] shrink-0 cursor-pointer items-center gap-3 text-left"
                        >
                          <span
                            className={cn(
                              "flex size-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors",
                              dayData.enabled
                                ? "border-[#141416] bg-[#141416] text-white"
                                : "border-[#D4D4D8] bg-white"
                            )}
                          >
                            {dayData.enabled && (
                              <Check className="size-3 stroke-[2.5]" />
                            )}
                          </span>
                          <span
                            className={cn(
                              "text-[13.5px] font-medium",
                              dayData.enabled
                                ? "text-[#18181B]"
                                : "text-[#A1A1AA]"
                            )}
                          >
                            {day}
                          </span>
                        </button>

                        {/* Slots + Inline Add Editor */}
                        <div className="flex flex-1 flex-col gap-2">
                          {dayData.enabled ? (
                            <div className="flex flex-wrap items-center gap-2">
                              {dayData.slots.map((slot) => (
                                <span
                                  key={slot.id}
                                  className="group inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-[#E4E4E7] bg-white px-3 text-[12.5px] font-medium text-[#18181B]"
                                >
                                  <span>{formatSlotRange(slot)}</span>
                                  {dayData.slots.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() => removeSlot(day, slot.id)}
                                      aria-label={`Remove ${formatSlotRange(slot)}`}
                                      className="hidden cursor-pointer text-[#A1A1AA] hover:text-[#18181B] group-hover:inline-flex"
                                    >
                                      <X className="size-3" />
                                    </button>
                                  )}
                                </span>
                              ))}

                              {!isAddingHere && (
                                <button
                                  type="button"
                                  onClick={() => startAddingSlot(day)}
                                  aria-label={`Add hours to ${day}`}
                                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] border border-[#E4E4E7] bg-white text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
                                >
                                  <Plus className="size-3.5" />
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="mt-1 text-[13px] text-[#A1A1AA]">
                              Unavailable
                            </span>
                          )}

                          {/* C25 — Inline Add Hours Editor */}
                          {isAddingHere && (
                            <div className="relative mt-0.5 flex flex-wrap items-center gap-2">
                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenTimeMenu((m) =>
                                      m === "start" ? null : "start"
                                    )
                                  }
                                  className={cn(
                                    "flex h-8 min-w-[96px] cursor-pointer items-center justify-between gap-2 rounded-[8px] border bg-white px-2.5 text-[12.5px] font-medium text-[#18181B]",
                                    openTimeMenu === "start"
                                      ? "border-[#18181B]"
                                      : "border-[#E4E4E7]"
                                  )}
                                >
                                  <span>{draftStart}</span>
                                  <ChevronDown className="size-3.5 text-[#71717A]" />
                                </button>

                                {openTimeMenu === "start" && (
                                  <div className="absolute top-10 left-0 z-30 w-[184px] overflow-hidden rounded-[12px] border border-[#E5E5E7] bg-white py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
                                    <div className="max-h-[210px] overflow-y-auto px-1.5">
                                      {TIME_OPTIONS.filter(
                                        (t) =>
                                          timeToMinutes(t) >=
                                          timeToMinutes("6:00 PM")
                                      ).map((time) => {
                                        const inUse = isTimeInUse(
                                          time,
                                          dayData.slots
                                        );
                                        const selected = time === draftStart;
                                        return (
                                          <button
                                            key={time}
                                            type="button"
                                            disabled={inUse}
                                            onClick={() => {
                                              setDraftStart(time);
                                              if (
                                                timeToMinutes(draftEnd) <=
                                                timeToMinutes(time)
                                              ) {
                                                const nextIdx = Math.min(
                                                  TIME_OPTIONS.indexOf(time) +
                                                    4,
                                                  TIME_OPTIONS.length - 1
                                                );
                                                setDraftEnd(
                                                  TIME_OPTIONS[nextIdx]
                                                );
                                              }
                                              setOpenTimeMenu(null);
                                            }}
                                            className={cn(
                                              "flex w-full items-center justify-between rounded-[7px] px-2.5 py-2 text-left text-[12.5px] transition-colors",
                                              inUse
                                                ? "cursor-not-allowed text-[#A1A1AA]"
                                                : selected
                                                  ? "cursor-pointer bg-[#F3F3F5] font-semibold text-[#18181B]"
                                                  : "cursor-pointer text-[#27272A] hover:bg-[#F7F7F9]"
                                            )}
                                          >
                                            <span>{time}</span>
                                            {inUse && (
                                              <span className="text-[11px] text-[#A1A1AA]">
                                                In use
                                              </span>
                                            )}
                                            {!inUse && selected && (
                                              <Check className="size-3.5 text-[#52525B]" />
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <p className="mt-1 border-t border-[#F1F1F3] px-3 pt-2 pb-1 text-[10.5px] leading-[1.35] text-[#A1A1AA]">
                                      Times already in your hours are greyed
                                      out.
                                    </p>
                                  </div>
                                )}
                              </div>

                              <span className="text-[12px] text-[#71717A]">
                                –
                              </span>

                              <div className="relative">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenTimeMenu((m) =>
                                      m === "end" ? null : "end"
                                    )
                                  }
                                  className={cn(
                                    "flex h-8 min-w-[96px] cursor-pointer items-center justify-between gap-2 rounded-[8px] border bg-white px-2.5 text-[12.5px] font-medium text-[#18181B]",
                                    openTimeMenu === "end"
                                      ? "border-[#18181B]"
                                      : "border-[#E4E4E7]"
                                  )}
                                >
                                  <span>{draftEnd}</span>
                                  <ChevronDown className="size-3.5 text-[#71717A]" />
                                </button>

                                {openTimeMenu === "end" && (
                                  <div className="absolute top-10 left-0 z-30 w-[160px] overflow-hidden rounded-[12px] border border-[#E5E5E7] bg-white py-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
                                    <div className="max-h-[200px] overflow-y-auto px-1.5">
                                      {TIME_OPTIONS.filter(
                                        (t) =>
                                          timeToMinutes(t) >
                                          timeToMinutes(draftStart)
                                      ).map((time) => {
                                        const selected = time === draftEnd;
                                        return (
                                          <button
                                            key={time}
                                            type="button"
                                            onClick={() => {
                                              setDraftEnd(time);
                                              setOpenTimeMenu(null);
                                            }}
                                            className={cn(
                                              "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-2 text-left text-[12.5px]",
                                              selected
                                                ? "bg-[#F3F3F5] font-semibold text-[#18181B]"
                                                : "text-[#27272A] hover:bg-[#F7F7F9]"
                                            )}
                                          >
                                            <span>{time}</span>
                                            {selected && (
                                              <Check className="size-3.5 text-[#52525B]" />
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => confirmAddSlot(day)}
                                aria-label="Confirm new hours"
                                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] bg-[#141416] text-white transition-colors hover:bg-[#262629]"
                              >
                                <Check className="size-3.5 stroke-[2.25]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAddingDay(null);
                                  setOpenTimeMenu(null);
                                }}
                                aria-label="Cancel new hours"
                                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] border border-[#E4E4E7] bg-white text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
                              >
                                <X className="size-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right: Copy Button + C26/C26b Popover */}
                      <div className="relative mt-1">
                        <button
                          type="button"
                          disabled={!dayData.enabled}
                          onClick={() => openCopyPopover(day)}
                          className={cn(
                            "text-[12.5px] font-medium transition-colors",
                            dayData.enabled
                              ? isCopyingHere
                                ? "cursor-pointer font-semibold text-[#18181B]"
                                : "cursor-pointer text-[#71717A] hover:text-[#18181B]"
                              : "cursor-not-allowed text-[#D4D4D8]"
                          )}
                        >
                          Copy
                        </button>

                        {isCopyingHere && (
                          <div
                            ref={popoverRef}
                            className="absolute top-8 right-0 z-40 w-[276px] max-w-[calc(100vw-2rem)] rounded-[14px] border border-[#E5E5E7] bg-white p-4 shadow-[0_16px_40px_rgba(0,0,0,0.14)]"
                          >
                            <p className="text-[13px] font-semibold text-[#18181B]">
                              Copy {day}&apos;s hours to
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#71717A]">
                              {dayData.slots.map(formatSlotRange).join(", ")}
                            </p>

                            {matchingDays.length > 0 && (
                              <div className="mt-3 rounded-[8px] bg-[#F4F3F0] px-3 py-2 text-[11px] leading-[1.4] text-[#52525B]">
                                {matchingDays
                                  .map((d) => SHORT_DAY_NAMES[d])
                                  .join(", ")
                                  .replace(/, ([^,]*)$/, " and $1")}{" "}
                                already have these hours — nothing to copy
                                there.
                              </div>
                            )}

                            <div className="mt-3 flex flex-col gap-2">
                              {DAYS_OF_WEEK.filter((d) => d !== day).map(
                                (targetDay) => {
                                  const targetSchedule = schedule[targetDay];
                                  const isSame =
                                    targetSchedule.enabled &&
                                    serializeSlots(targetSchedule.slots) ===
                                      sourceKey;
                                  const isChecked =
                                    isSame || copyTargets.has(targetDay);

                                  return (
                                    <button
                                      key={targetDay}
                                      type="button"
                                      disabled={isSame}
                                      onClick={() =>
                                        toggleCopyTarget(targetDay)
                                      }
                                      className={cn(
                                        "flex w-full items-center justify-between py-0.5 text-left text-[12.5px]",
                                        isSame
                                          ? "cursor-not-allowed text-[#A1A1AA]"
                                          : "cursor-pointer text-[#18181B]"
                                      )}
                                    >
                                      <span className="flex items-center gap-2.5">
                                        <span
                                          className={cn(
                                            "flex size-4 items-center justify-center rounded-[4px] border",
                                            isSame
                                              ? "border-[#E4E4E7] bg-[#F4F4F5] text-[#A1A1AA]"
                                              : isChecked
                                                ? "border-[#141416] bg-[#141416] text-white"
                                                : "border-[#D4D4D8] bg-white"
                                          )}
                                        >
                                          {isChecked && (
                                            <Check className="size-2.5 stroke-[2.75]" />
                                          )}
                                        </span>
                                        <span>{targetDay}</span>
                                      </span>

                                      {isSame ? (
                                        <span className="text-[11px] text-[#A1A1AA]">
                                          Same hours
                                        </span>
                                      ) : !targetSchedule.enabled ? (
                                        <span className="text-[11px] text-[#A1A1AA]">
                                          Turns it on
                                        </span>
                                      ) : null}
                                    </button>
                                  );
                                }
                              )}
                            </div>

                            <p className="mt-3 border-t border-[#F1F1F3] pt-2.5 text-[11px] text-[#A1A1AA]">
                              Replaces the hours on the days you pick.
                            </p>

                            <div className="mt-3 flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setCopySourceDay(null)}
                                className="h-8 cursor-pointer rounded-[7px] border border-[#E4E4E7] bg-white px-3 text-[12px] font-medium text-[#52525B] hover:bg-[#F4F4F5]"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={copyTargets.size === 0}
                                onClick={applyCopyHours}
                                className={cn(
                                  "h-8 rounded-[7px] px-3 text-[12px] font-medium transition-colors",
                                  copyTargets.size > 0
                                    ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                                    : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
                                )}
                              >
                                {getCopyButtonLabel()}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex items-start gap-2.5 rounded-[10px] bg-[#F5F5F7] px-4 py-3 text-[12px] leading-[1.45] text-[#52525B]">
                <Shield className="mt-0.5 size-4 shrink-0 text-[#71717A]" />
                <p>
                  Changes to your hours only apply to new bookings — calls
                  already booked won&apos;t change. Every request needs your
                  approval, and unanswered requests expire after 48h or 2h
                  before the call.
                </p>
              </div>
            </section>

            {/* Right Column: Unavailable days + Booking rules + Barter collaborations */}
            <aside className="flex flex-col gap-4">
              <section className="rounded-[16px] border border-[#E5E5E7] bg-white p-5">
                <h2 className="text-[14.5px] font-semibold text-[#18181B]">
                  Unavailable days
                </h2>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#71717A]">
                  No one can book you on these days. If your AI agent is on, it
                  still takes brand calls.
                </p>

                {unavailableRanges.length > 0 && (
                  <div className="mt-3.5 flex flex-col gap-2">
                    {unavailableRanges.map((range) => (
                      <div
                        key={range.id}
                        className="flex items-center justify-between gap-3 rounded-[10px] bg-[#F3F3F5] px-3.5 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-11 shrink-0 text-center">
                            <p className="text-[9.5px] font-semibold tracking-wider text-[#71717A] uppercase">
                              {range.monthLabel}
                            </p>
                            <p className="text-[12.5px] font-bold text-[#18181B]">
                              {range.dayRangeLabel}
                            </p>
                          </div>
                          <div>
                            <p className="text-[13px] font-semibold text-[#18181B]">
                              {range.title}
                            </p>
                            <p className="text-[11.5px] text-[#71717A]">
                              {range.subtitle}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onChangeUnavailable(
                              unavailableRanges.filter((r) => r.id !== range.id)
                            );
                            markDirty();
                          }}
                          aria-label={`Remove ${range.title}`}
                          className="cursor-pointer text-[#A1A1AA] transition-colors hover:text-[#18181B]"
                        >
                          <X className="size-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setUnavailableModalOpen(true)}
                  className="mt-3 h-9 w-full cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white text-[12.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F9FAFB]"
                >
                  Add unavailable days
                </button>
              </section>

              <section className="rounded-[16px] border border-[#E5E5E7] bg-white p-5">
                <h2 className="text-[14.5px] font-semibold text-[#18181B]">
                  Booking rules
                </h2>
                <p className="mt-1 text-[12px] text-[#71717A]">
                  Recommended settings — most creators keep these.
                </p>

                <div className="mt-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] text-[#27272A]">
                      Break between calls
                    </span>
                    <div className="relative">
                      <select
                        value={bookingRules.breakMinutes}
                        onChange={(e) => {
                          onChangeRules({
                            ...bookingRules,
                            breakMinutes: e.target.value,
                          });
                          markDirty();
                        }}
                        className="h-8 cursor-pointer appearance-none rounded-[7px] bg-[#F4F4F5] pr-7 pl-3 text-[12px] font-medium text-[#18181B] outline-none hover:bg-[#EAEAEF]"
                      >
                        {BREAK_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-[#71717A]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] text-[#27272A]">
                      Notice before a booking
                    </span>
                    <div className="relative">
                      <select
                        value={bookingRules.noticeBefore}
                        onChange={(e) => {
                          onChangeRules({
                            ...bookingRules,
                            noticeBefore: e.target.value,
                          });
                          markDirty();
                        }}
                        className="h-8 cursor-pointer appearance-none rounded-[7px] bg-[#F4F4F5] pr-7 pl-3 text-[12px] font-medium text-[#18181B] outline-none hover:bg-[#EAEAEF]"
                      >
                        {NOTICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-[#71717A]" />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] text-[#27272A]">
                      Book up to
                    </span>
                    <div className="relative">
                      <select
                        value={bookingRules.bookUpTo}
                        onChange={(e) => {
                          onChangeRules({
                            ...bookingRules,
                            bookUpTo: e.target.value,
                          });
                          markDirty();
                        }}
                        className="h-8 cursor-pointer appearance-none rounded-[7px] bg-[#F4F4F5] pr-7 pl-3 text-[12px] font-medium text-[#18181B] outline-none hover:bg-[#EAEAEF]"
                      >
                        {WINDOW_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute top-1/2 right-2 size-3 -translate-y-1/2 text-[#71717A]" />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onChangeRules(RECOMMENDED_BOOKING_RULES);
                    markDirty();
                  }}
                  className="mt-4 cursor-pointer text-[12px] font-semibold text-[#18181B] hover:underline"
                >
                  Reset to recommended
                </button>
              </section>

              <section className="rounded-[16px] border border-[#E5E5E7] bg-white p-5">
                <h2 className="text-[14.5px] font-semibold text-[#18181B]">
                  Barter collaborations
                </h2>
                <p className="mt-1 text-[12px] leading-[1.45] text-[#71717A]">
                  Whether brands can offer you a product-exchange deal instead
                  of a paid one — based on your Instagram follower count.
                </p>

                <p className="mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-[#18181B]">
                  <span className="size-1.5 rounded-full bg-[#18181B]" />
                  <span>
                    Available to you — under 10,000 Instagram followers
                  </span>
                </p>

                <p className="mt-1.5 text-[11.5px] leading-[1.45] text-[#71717A]">
                  AI never takes a barter call, even if your AI agent is on.
                  You&apos;ll handle those yourself.
                </p>
              </section>
            </aside>
          </div>
        )}
      </div>

      {/* Floating Bottom-Right Booking Page Pill */}
      <div className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between gap-2.5 rounded-full border border-[#E5E5E7] bg-white py-2 pr-2 pl-3.5 shadow-[0_8px_28px_rgba(0,0,0,0.09)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:justify-start sm:gap-3 sm:pl-4">
        <Globe className="size-4 shrink-0 text-[#71717A]" />
        <div className="min-w-0 leading-tight">
          <p className="text-[10px] text-[#71717A]">Your booking page</p>
          <p className="truncate text-[12px] font-semibold text-[#18181B]">
            creator.link/{bookingSlug}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopyBookingUrl}
          className="h-8 cursor-pointer rounded-full border border-[#E4E4E7] bg-white px-3 text-[12px] font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
        >
          {copiedLink ? "Copied" : "Copy"}
        </button>
        <button
          type="button"
          onClick={handleBackClick}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-[#141416] px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#262629]"
        >
          <ArrowUpRight className="size-3.5" />
          <span>Open</span>
        </button>
      </div>

      {/* C40b — Green Saved Toast Pill */}
      {showSavedToast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-[#229A52] px-4 py-2.5 text-[12.5px] font-medium text-white shadow-[0_10px_30px_rgba(34,154,82,0.35)] sm:px-5 sm:text-[13px]"
        >
          <Check className="size-4 stroke-[2.5]" />
          <span>Availability saved · Your booked calls stay as they are</span>
        </div>
      )}

      {/* C27 — Add Unavailable Days Modal */}
      <AddUnavailableModal
        open={unavailableModalOpen}
        onOpenChange={setUnavailableModalOpen}
        existingRanges={unavailableRanges}
        onAddRange={(newRange) => {
          onChangeUnavailable([...unavailableRanges, newRange]);
          markDirty();
        }}
      />

      {/* C41 & C42 — Unsaved Changes Modals */}
      <UnsavedChangesModal
        mode={unsavedModalMode}
        onDiscard={() => {
          restoreSnapshot();
          const next = pendingActionRef.current;
          pendingActionRef.current = null;
          setUnsavedModalMode(null);
          onClearExternalLeave?.();
          next?.();
        }}
        onSaveAndContinue={() => {
          const next = pendingActionRef.current;
          pendingActionRef.current = null;
          setUnsavedModalMode(null);
          onClearExternalLeave?.();
          commitSave(() => next?.());
        }}
        onStay={() => {
          pendingActionRef.current = null;
          setUnsavedModalMode(null);
          onClearExternalLeave?.();
        }}
      />
    </div>
  );
}
