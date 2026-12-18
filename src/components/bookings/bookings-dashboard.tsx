"use client";

import * as React from "react";
import {
  Calendar,
  CalendarCheck,
  Check,
  ChevronRight,
  Clock,
  MoreHorizontal,
  Phone,
  Radio,
  TrendingUp,
  Video,
} from "lucide-react";
import { cn } from "cn";
import { FanRequestSheet } from "@/components/bookings/fan-request-sheet";
import { DeclineRequestModal } from "@/components/bookings/decline-request-modal";
import type {
  CallRequestItem,
  LiveCallPhase,
  UpcomingCallItem,
} from "@/components/bookings/types";

interface BookingsDashboardProps {
  requests: CallRequestItem[];
  upcomingCalls: UpcomingCallItem[];
  callPhase: LiveCallPhase;
  onCycleCallPhase: () => void;
  onAcceptRequest: (id: string) => void;
  onDeclineRequest: (request: CallRequestItem) => void;
  onUndoDecline: () => void;
  lastDeclined: CallRequestItem | null;
  onCancelAllUpcoming: () => void;
  onUndoCancelAll: () => void;
  cancelledAllToast: boolean;
  onManageAvailability: () => void;
}

const KPI_CARDS = [
  { label: "Total live streams", value: "1,000", delta: "+12", icon: Radio },
  { label: "Total video calls", value: "1,000", delta: "+12", icon: Video },
  { label: "Total audio calls", value: "1,000", delta: "+12", icon: Phone },
  {
    label: "Total bookings",
    value: "1,000",
    delta: "+12",
    icon: CalendarCheck,
  },
];

export function BookingsDashboard({
  requests,
  upcomingCalls,
  callPhase,
  onCycleCallPhase,
  onAcceptRequest,
  onDeclineRequest,
  onUndoDecline,
  lastDeclined,
  onCancelAllUpcoming,
  onUndoCancelAll,
  cancelledAllToast,
  onManageAvailability,
}: BookingsDashboardProps) {
  const [selectedRequest, setSelectedRequest] =
    React.useState<CallRequestItem | null>(null);
  const [decliningRequest, setDecliningRequest] =
    React.useState<CallRequestItem | null>(null);
  const [joinedCallName, setJoinedCallName] = React.useState<string | null>(
    null
  );

  const nextCall = upcomingCalls[0];

  return (
    <div className="mx-auto max-w-[1040px] px-4 py-6 pb-20 sm:px-6 md:px-10 md:py-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] leading-[1.2] font-bold tracking-[-0.02em] text-[#18181B]">
            Bookings
          </h1>
          <p className="mt-1 text-[13px] text-[#71717A]">
            Manage 1:1 call requests from fans and brands, and your upcoming
            calls.
          </p>
        </div>

        <button
          type="button"
          onClick={onManageAvailability}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] border border-[#E4E4E7] bg-white px-3.5 text-[12.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F9FAFB]"
        >
          <Calendar className="size-3.5 text-[#52525B]" />
          <span>Manage availability &amp; Pricing</span>
        </button>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-3.5 lg:grid-cols-4">
        {KPI_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-[14px] border border-[#EAEAEF] bg-white p-3.5 sm:p-4"
            >
              <div className="flex items-center gap-2 text-[12px] text-[#71717A]">
                <span className="flex size-5 items-center justify-center rounded-[5px] bg-[#F5F3FF] text-[#7C3AED]">
                  <Icon className="size-3" />
                </span>
                <span>{card.label}</span>
              </div>
              <p className="mt-2.5 text-[22px] font-bold tracking-[-0.02em] text-[#18181B]">
                {card.value}
              </p>
              <p className="mt-2 flex items-center gap-1 text-[11.5px] text-[#71717A]">
                <TrendingUp className="size-3 text-[#16A34A]" />
                <span className="font-semibold text-[#16A34A]">
                  {card.delta}
                </span>
                <span>from last week</span>
              </p>
            </div>
          );
        })}
      </div>

      {/* Main 2-Column Content */}
      <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[1fr_292px]">
        {/* Left Column: Requests + Upcoming */}
        <div>
          <div className="mb-2 flex justify-end">
            <button
              type="button"
              className="inline-flex cursor-pointer items-center gap-0.5 text-[12px] font-medium text-[#52525B] hover:text-[#18181B]"
            >
              <span>Past calls</span>
              <ChevronRight className="size-3.5" />
            </button>
          </div>

          {/* NEEDS YOUR RESPONSE */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[11px] font-semibold tracking-[0.08em] text-[#52525B] uppercase">
                NEEDS YOUR RESPONSE
              </h2>
              <span className="flex size-5 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#18181B]">
                {requests.length}
              </span>
            </div>
            <p className="text-[11.5px] text-[#A1A1AA]">
              Unanswered requests expire after 48h, or 2h before the call
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-3">
            {requests.length === 0 ? (
              <div className="rounded-[14px] border border-[#EAEAEF] bg-white p-6 text-center text-[13px] text-[#71717A]">
                All caught up — no pending call requests.
              </div>
            ) : (
              requests.map((req) => (
                <article
                  key={req.id}
                  className={cn(
                    "rounded-[14px] border bg-white p-4 transition-colors sm:p-5",
                    selectedRequest?.id === req.id
                      ? "border-[#18181B]"
                      : "border-[#EAEAEF]"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[12px] font-semibold text-[#52525B]">
                        {req.initial}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-semibold text-[#18181B]">
                            {req.name}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[12px] text-[#71717A]">
                            {req.callType === "Video" ? (
                              <Video className="size-3" />
                            ) : (
                              <Phone className="size-3" />
                            )}
                            {req.callType} · {req.durationLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#71717A]">
                          {req.handle} · {req.historyLabel}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="text-[14px] font-bold text-[#18181B]">
                        {req.priceLabel}
                      </p>
                      <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-medium text-[#C2410C]">
                        <Clock className="size-3" />
                        {req.respondInLabel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 text-[12.5px] font-medium text-[#3F3F46]">
                    <Calendar className="size-3.5 text-[#71717A]" />
                    <span>{req.dateTimeLabel}</span>
                  </div>

                  {req.overlapNotice && (
                    <div className="mt-2 inline-flex items-center gap-1.5 rounded-[6px] bg-[#F4F4F5] px-2.5 py-1 text-[11px] text-[#52525B]">
                      <Clock className="size-3 shrink-0 text-[#71717A]" />
                      <span>{req.overlapNotice}</span>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F4F4F5] pt-3">
                    <button
                      type="button"
                      onClick={() => setSelectedRequest(req)}
                      className="inline-flex cursor-pointer items-center gap-0.5 text-[12px] font-medium text-[#52525B] hover:text-[#18181B]"
                    >
                      <span>View details</span>
                      <ChevronRight className="size-3.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDecliningRequest(req)}
                        className="h-8 cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white px-3.5 text-[12px] font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5]"
                      >
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => onAcceptRequest(req.id)}
                        className="h-8 cursor-pointer rounded-[8px] bg-[#141416] px-4 text-[12px] font-medium text-white transition-colors hover:bg-[#262629]"
                      >
                        Accept
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* UPCOMING */}
          <div className="mt-7 flex items-center gap-2">
            <h2 className="text-[11px] font-semibold tracking-[0.08em] text-[#52525B] uppercase">
              UPCOMING
            </h2>
            <span className="flex size-5 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#18181B]">
              {upcomingCalls.length}
            </span>
          </div>

          <div className="mt-3 divide-y divide-[#F1F1F3] overflow-hidden rounded-[14px] border border-[#EAEAEF] bg-white">
            {upcomingCalls.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#71717A]">
                No upcoming calls scheduled.
              </div>
            ) : (
              upcomingCalls.map((call) => (
                <div
                  key={call.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {/* Date Square */}
                    <div
                      className={cn(
                        "flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-[8px] leading-tight",
                        call.isToday
                          ? "bg-[#141416] text-white"
                          : "bg-[#F4F4F5] text-[#18181B]"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[9px] font-semibold uppercase",
                          call.isToday ? "text-white/75" : "text-[#71717A]"
                        )}
                      >
                        {call.dayShort}
                      </span>
                      <span className="text-[14px] font-bold">
                        {call.dayNum}
                      </span>
                    </div>

                    {/* Avatar + Details */}
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#52525B]">
                      {call.initial}
                    </span>

                    <div>
                      <p className="text-[13.5px] font-semibold text-[#18181B]">
                        {call.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[12px] text-[#71717A]">
                        {call.callType === "Video" ? (
                          <Video className="size-3" />
                        ) : (
                          <Phone className="size-3" />
                        )}
                        <span>
                          {call.timeRange} · {call.callType} ·{" "}
                          {call.durationLabel} · {call.priceLabel}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Right Actions (C1 scheduled vs C48 join-window vs C50 live) */}
                  <div className="flex items-center gap-2">
                    {call.isToday ? (
                      callPhase === "live" ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF2F2] px-2.5 py-1 text-[11.5px] font-medium text-[#DC2626]">
                            <span className="size-1.5 rounded-full bg-[#DC2626]" />
                            Live
                          </span>
                          <button
                            type="button"
                            onClick={() => setJoinedCallName(call.name)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#DC443E] px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#C63832]"
                          >
                            <Video className="size-3.5" />
                            <span>Join now</span>
                          </button>
                        </>
                      ) : callPhase === "join-window" ? (
                        <>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-2.5 py-1 text-[11.5px] font-medium text-[#15803D]">
                            <span className="size-1.5 rounded-full bg-[#16A34A]" />
                            Starts in 8 min
                          </span>
                          <button
                            type="button"
                            onClick={() => setJoinedCallName(call.name)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#141416] px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-[#262629]"
                          >
                            <Video className="size-3.5" />
                            <span>Join</span>
                          </button>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[12px] text-[#71717A]">
                          <Clock className="size-3.5" />
                          Starts in 2h 15m
                        </span>
                      )
                    ) : (
                      <button
                        type="button"
                        className="h-8 cursor-pointer rounded-[8px] border border-[#E4E4E7] bg-white px-3.5 text-[12px] font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5]"
                      >
                        Details
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label={`More actions for ${call.name}`}
                      className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-[#A1A1AA] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                    >
                      <MoreHorizontal className="size-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* C49 — Cancel All Upcoming Calls Red Button */}
          {upcomingCalls.length > 0 && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onCancelAllUpcoming}
                className="h-10 cursor-pointer rounded-[10px] bg-[#DC443E] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#C63832]"
              >
                Cancel all upcoming calls
              </button>
            </div>
          )}
        </div>

        {/* Right Sidebar: Next Call Dark Card (C1 / C48 / C50) + AI Agent Banner */}
        <aside className="flex flex-col gap-3.5 xl:mt-6">
          {nextCall && (
            <div className="rounded-[16px] bg-[#141417] p-5 text-white">
              <div className="flex items-center justify-between text-[11.5px]">
                {callPhase === "live" ? (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#E4E4E7]">
                    Live now
                  </span>
                ) : (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-[#D4D4D8]">
                    Next call
                  </span>
                )}

                {/* Clicking cycles C1 (scheduled) -> C48 (join-window) -> C50 (live) */}
                <button
                  type="button"
                  onClick={onCycleCallPhase}
                  title="Click to preview call state (2h 15m -> 8 min -> Live now)"
                  className="cursor-pointer font-medium text-[#D4D4D8] transition-colors hover:text-white"
                >
                  {callPhase === "live"
                    ? "Started 2 min ago"
                    : callPhase === "join-window"
                      ? "in 8 min"
                      : "in 2h 15m"}
                </button>
              </div>

              <div className="mt-3.5 flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-[13px] font-semibold text-white">
                  {nextCall.initial}
                </span>
                <div>
                  <p className="text-[14px] font-semibold text-white">
                    {nextCall.name}
                  </p>
                  <p className="text-[11.5px] text-[#A1A1AA]">
                    Today · 4:00 PM · {nextCall.callType} ·{" "}
                    {nextCall.durationLabel}
                  </p>
                </div>
              </div>

              {callPhase === "live" ? (
                <button
                  type="button"
                  onClick={() => setJoinedCallName(nextCall.name)}
                  className="mt-4 h-10 w-full cursor-pointer rounded-[8px] bg-[#DC443E] text-[13px] font-semibold text-white transition-colors hover:bg-[#C63832]"
                >
                  Join now
                </button>
              ) : callPhase === "join-window" ? (
                <button
                  type="button"
                  onClick={() => setJoinedCallName(nextCall.name)}
                  className="mt-4 h-10 w-full cursor-pointer rounded-[8px] bg-white text-[13px] font-semibold text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
                >
                  Join call
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="mt-4 h-10 w-full cursor-not-allowed rounded-[8px] bg-white/10 text-[13px] font-semibold text-[#D4D4D8]"
                >
                  Opens at 3:50 PM
                </button>
              )}

              <p className="mt-3 text-center text-[10.5px] leading-[1.4] text-[#71717A]">
                {callPhase === "live"
                  ? `${nextCall.name.split(" ")[0]} is waiting for you.`
                  : callPhase === "join-window"
                    ? `Check your camera and mic in the lobby before ${nextCall.name.split(" ")[0]} joins.`
                    : "You can join 10 minutes before the call."}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 rounded-[14px] border border-[#EAEAEF] bg-white p-4">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 text-[13px] text-[#71717A]">✦</span>
              <p className="text-[12px] leading-[1.45] text-[#3F3F46]">
                Your AI agent spoke with 2 brands —{" "}
                <span className="font-semibold text-[#18181B]">
                  Zomato and Lenskart
                </span>
              </p>
            </div>
            <button
              type="button"
              className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 text-[11.5px] font-semibold text-[#18181B] hover:underline"
            >
              <span>View all</span>
              <ChevronRight className="size-3" />
            </button>
          </div>
        </aside>
      </div>

      {/* C23 — Fan Request Side Panel */}
      <FanRequestSheet
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onAccept={onAcceptRequest}
        onDecline={(req) => {
          setSelectedRequest(null);
          setDecliningRequest(req);
        }}
      />

      {/* C36 — Decline Request Modal */}
      <DeclineRequestModal
        request={decliningRequest}
        onClose={() => setDecliningRequest(null)}
        onConfirmDecline={({ request }) => {
          onDeclineRequest(request);
        }}
      />

      {/* C32 — Green Refunded Toast with Undo */}
      {lastDeclined && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full bg-[#229A52] px-4 py-2.5 text-[12px] font-medium text-white shadow-[0_10px_30px_rgba(34,154,82,0.35)] sm:px-5 sm:text-[12.5px]"
        >
          <Check className="size-4 stroke-[2.5]" />
          <span>
            Request declined · {lastDeclined.firstName} is refunded{" "}
            {lastDeclined.priceLabel}
          </span>
          <button
            type="button"
            onClick={onUndoDecline}
            className="ml-1 cursor-pointer font-semibold underline underline-offset-2 hover:opacity-90"
          >
            Undo
          </button>
        </div>
      )}

      {/* Cancel All Upcoming Undo Toast */}
      {cancelledAllToast && !lastDeclined && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2.5 rounded-full bg-[#141416] px-4 py-2.5 text-[12px] font-medium text-white shadow-xl sm:px-5 sm:text-[12.5px]"
        >
          <span>All upcoming calls cancelled · Refunds initiated</span>
          <button
            type="button"
            onClick={onUndoCancelAll}
            className="ml-1 cursor-pointer font-semibold underline underline-offset-2 hover:opacity-90"
          >
            Undo
          </button>
        </div>
      )}

      {/* Call Lobby Feedback Toast */}
      {joinedCallName && (
        <div
          role="status"
          className="fixed right-6 bottom-6 z-50 flex items-center gap-3 rounded-[12px] bg-[#141416] px-4 py-3 text-[13px] text-white shadow-xl"
        >
          <span>Opening call lobby with {joinedCallName}...</span>
          <button
            type="button"
            onClick={() => setJoinedCallName(null)}
            className="cursor-pointer text-[12px] font-semibold text-[#A1A1AA] hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
