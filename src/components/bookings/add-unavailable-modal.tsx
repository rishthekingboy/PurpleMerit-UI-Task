"use client";

import * as React from "react";
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "cn";
import type { UnavailableRange } from "@/components/bookings/types";

interface AddUnavailableModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingRanges: UnavailableRange[];
  onAddRange: (range: UnavailableRange) => void;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Booked calls in October 2026 matching Figma C27 conflict warning
const BOOKED_CALLS_OCT_2026 = [
  {
    day: 21,
    name: "Ananya Rao",
    meta: "Wed, Oct 21 · 6:00 PM · Voice",
  },
  {
    day: 22,
    name: "Mamaearth",
    meta: "Thu, Oct 22 · 2:00 PM · Video",
  },
];

export function AddUnavailableModal({
  open,
  onOpenChange,
  existingRanges,
  onAddRange,
}: AddUnavailableModalProps) {
  // Default to October 2026 with Oct 20–22 selected (matches Figma C27 immediately, fully editable)
  const [year, setYear] = React.useState(2026);
  const [monthIndex, setMonthIndex] = React.useState(9); // October
  const [startDay, setStartDay] = React.useState<number | null>(20);
  const [endDay, setEndDay] = React.useState<number | null>(22);
  const [note, setNote] = React.useState("Goa shoot");

  React.useEffect(() => {
    if (open) {
      setYear(2026);
      setMonthIndex(9);
      setStartDay(20);
      setEndDay(22);
      setNote("Goa shoot");
    }
  }, [open]);

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const firstDayJs = new Date(year, monthIndex, 1).getDay();
  const leadingBlanks = (firstDayJs + 6) % 7;

  const existingInMonth = existingRanges.filter(
    (r) => r.year === year && r.monthIndex === monthIndex
  );

  function isDayAlreadyUnavailable(day: number) {
    return existingInMonth.some((r) => day >= r.startDay && day <= r.endDay);
  }

  function handleSelectDay(day: number) {
    if (isDayAlreadyUnavailable(day)) return;
    if (startDay === null || (startDay !== null && endDay !== null)) {
      setStartDay(day);
      setEndDay(null);
    } else if (day < startDay) {
      setEndDay(startDay);
      setStartDay(day);
    } else {
      setEndDay(day);
    }
  }

  const effectiveStart = startDay;
  const effectiveEnd = endDay ?? startDay;

  const dayCount =
    effectiveStart !== null && effectiveEnd !== null
      ? effectiveEnd - effectiveStart + 1
      : 0;

  const conflictingCalls =
    year === 2026 &&
    monthIndex === 9 &&
    effectiveStart !== null &&
    effectiveEnd !== null
      ? BOOKED_CALLS_OCT_2026.filter(
          (c) => c.day >= effectiveStart && c.day <= effectiveEnd
        )
      : [];

  function formatSummaryLabel() {
    if (effectiveStart === null || effectiveEnd === null) {
      return "Select dates on the calendar";
    }
    const startDate = new Date(year, monthIndex, effectiveStart);
    const endDate = new Date(year, monthIndex, effectiveEnd);
    const sLabel = `${DAY_SHORT[startDate.getDay()]}, ${SHORT_MONTHS[monthIndex]} ${effectiveStart}`;
    if (effectiveStart === effectiveEnd) {
      return `${sLabel} · 1 day unavailable`;
    }
    const eLabel = `${DAY_SHORT[endDate.getDay()]}, ${SHORT_MONTHS[monthIndex]} ${effectiveEnd}`;
    return `${sLabel} – ${eLabel} · ${dayCount} days unavailable`;
  }

  function handlePrevMonth() {
    if (monthIndex === 0) {
      setMonthIndex(11);
      setYear((y) => y - 1);
    } else {
      setMonthIndex((m) => m - 1);
    }
    setStartDay(null);
    setEndDay(null);
  }

  function handleNextMonth() {
    if (monthIndex === 11) {
      setMonthIndex(0);
      setYear((y) => y + 1);
    } else {
      setMonthIndex((m) => m + 1);
    }
    setStartDay(null);
    setEndDay(null);
  }

  function handleConfirm() {
    if (effectiveStart === null || effectiveEnd === null) return;
    const dayRangeLabel =
      effectiveStart === effectiveEnd
        ? `${effectiveStart}`
        : `${effectiveStart}–${effectiveEnd}`;
    onAddRange({
      id: `unavail-${Date.now()}`,
      monthLabel: SHORT_MONTHS[monthIndex].toUpperCase(),
      dayRangeLabel,
      title: note.trim() || "Unavailable",
      subtitle: "Unavailable all day",
      startDay: effectiveStart,
      endDay: effectiveEnd,
      monthIndex,
      year,
    });
    onOpenChange(false);
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 duration-150" />

        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 max-h-[92vh] w-[calc(100%-2rem)] max-w-[464px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[20px] border border-[#E5E5E7] bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.18)] outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 duration-150">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogPrimitive.Title className="text-[18px] font-semibold tracking-[-0.015em] text-[#18181B]">
                Add unavailable days
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-[12.5px] text-[#71717A]">
                Pick the days you&apos;re not available. No one can book you on
                these days.
              </DialogPrimitive.Description>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close modal"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Calendar Box */}
          <div className="mt-4 rounded-[12px] border border-[#EAEAEF] bg-white p-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Previous month"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="text-[13.5px] font-semibold text-[#18181B]">
                {MONTHS[monthIndex]} {year}
              </span>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Next month"
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium text-[#A1A1AA]">
              {WEEKDAYS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-[12.5px]">
              {Array.from({ length: leadingBlanks }).map((_, i) => (
                <div key={`blank-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                (day) => {
                  const alreadyBlocked = isDayAlreadyUnavailable(day);
                  const isEndpoint =
                    day === effectiveStart || day === effectiveEnd;
                  const isInBetween =
                    effectiveStart !== null &&
                    effectiveEnd !== null &&
                    day > effectiveStart &&
                    day < effectiveEnd;

                  return (
                    <button
                      key={day}
                      type="button"
                      disabled={alreadyBlocked}
                      onClick={() => handleSelectDay(day)}
                      className={cn(
                        "mx-auto flex h-8 w-full items-center justify-center text-[12.5px] font-medium transition-colors",
                        alreadyBlocked &&
                          "cursor-not-allowed text-[#D4D4D8] line-through",
                        !alreadyBlocked &&
                          !isEndpoint &&
                          !isInBetween &&
                          "cursor-pointer rounded-[6px] text-[#27272A] hover:bg-[#F4F4F5]",
                        isEndpoint &&
                          "cursor-pointer rounded-[6px] bg-[#141416] text-white",
                        isInBetween &&
                          "cursor-pointer bg-[#EAEAEF] text-[#18181B]"
                      )}
                    >
                      {day}
                    </button>
                  );
                }
              )}
            </div>

            {existingInMonth.length > 0 && (
              <p className="mt-3 border-t border-[#F4F4F5] pt-2.5 text-[11px] text-[#A1A1AA]">
                {existingInMonth
                  .map(
                    (r) =>
                      `${SHORT_MONTHS[r.monthIndex]} ${r.dayRangeLabel} is already unavailable (${r.title})`
                  )
                  .join(" · ")}
              </p>
            )}
          </div>

          {/* Selected Range Summary Bar */}
          <div className="mt-3.5 flex items-center gap-2 rounded-[8px] bg-[#F4F3F0] px-3.5 py-2.5 text-[12.5px] font-medium text-[#18181B]">
            <CalendarIcon className="size-3.5 shrink-0 text-[#52525B]" />
            <span>{formatSummaryLabel()}</span>
          </div>

          {/* Note Input */}
          <div className="mt-3.5">
            <label
              htmlFor="unavailable-note"
              className="block text-[12px] font-medium text-[#3F3F46]"
            >
              Note for yourself (optional)
            </label>
            <input
              id="unavailable-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Goa shoot"
              className="mt-1.5 h-10 w-full rounded-[8px] border border-[#E4E4E7] bg-white px-3 text-[13px] text-[#18181B] placeholder:text-[#A1A1AA] outline-none focus:border-[#18181B]"
            />
          </div>

          {/* Conflict Warning Box */}
          {conflictingCalls.length > 0 && (
            <div className="mt-3.5 rounded-[12px] border border-[#FDE3B8] bg-[#FFF5E6] p-3.5">
              <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B45309]">
                <AlertTriangle className="size-3.5 shrink-0" />
                <span>
                  {conflictingCalls.length} booked{" "}
                  {conflictingCalls.length === 1 ? "call falls" : "calls fall"}{" "}
                  on these days
                </span>
              </div>

              <div className="mt-2 flex flex-col gap-1 text-[11.5px]">
                {conflictingCalls.map((call) => (
                  <p key={call.name} className="text-[#78350F]">
                    <span className="font-semibold text-[#18181B]">
                      {call.name}
                    </span>{" "}
                    <span className="text-[#92400E]">{call.meta}</span>
                  </p>
                ))}
              </div>

              <p className="mt-2 text-[11px] leading-[1.45] text-[#B45309]">
                These calls stay booked. If you can&apos;t make one, cancel it
                from Upcoming — they&apos;ll get your booking link to pick
                another time.
              </p>
            </div>
          )}

          {/* Footer Buttons */}
          <div className="mt-5 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-9 cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white px-4 text-[12.5px] font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={dayCount === 0}
              onClick={handleConfirm}
              className={cn(
                "h-9 rounded-[8px] px-4 text-[12.5px] font-medium transition-colors",
                dayCount > 0
                  ? "cursor-pointer bg-[#141416] text-white hover:bg-[#262629]"
                  : "cursor-not-allowed bg-[#E5E5E7] text-[#A1A1AA]"
              )}
            >
              Add unavailable days
            </button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
