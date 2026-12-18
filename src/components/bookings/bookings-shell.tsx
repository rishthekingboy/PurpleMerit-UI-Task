"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import {
  CreatorSidebar,
  type SidebarNavId,
} from "@/components/dashboard/creator-sidebar";
import { HomePlaceholderView } from "@/components/dashboard/home-placeholder-view";
import { BookingsIntro } from "@/components/bookings/bookings-intro";
import { AvailabilityView } from "@/components/bookings/availability-view";
import { BookingsDashboard } from "@/components/bookings/bookings-dashboard";
import {
  CallNotificationToast,
  type GlobalCallNotificationType,
} from "@/components/bookings/call-notification-toast";
import {
  type BookingRules,
  type CallRequestItem,
  INITIAL_CALL_REQUESTS,
  INITIAL_UNAVAILABLE_RANGES,
  INITIAL_UPCOMING_CALLS,
  INITIAL_WEEKLY_SCHEDULE,
  type LiveCallPhase,
  RECOMMENDED_BOOKING_RULES,
  type UnavailableRange,
  type UpcomingCallItem,
  type WeeklySchedule,
} from "@/components/bookings/types";

export type BookingsSubView = "home" | "intro" | "availability" | "dashboard";

interface BookingsShellProps {
  initialView?: BookingsSubView;
  username?: string;
  userName?: string;
  userEmail?: string;
  onOpenWebsite?: () => void;
}

export function BookingsShell({
  initialView = "intro",
  username = "aanya",
  userName = "Karina Dang",
  userEmail = "karinadang.design@gmail.com",
  onOpenWebsite,
}: BookingsShellProps) {
  const [subView, setSubView] = React.useState<BookingsSubView>(initialView);
  const [hasCompletedSetup, setHasCompletedSetup] = React.useState(
    initialView === "dashboard"
  );
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Availability dirty guard for sidebar navigation (C41)
  const [availabilityDirty, setAvailabilityDirty] = React.useState(false);
  const [pendingNav, setPendingNav] = React.useState<SidebarNavId | null>(null);

  // Availability state
  const [schedule, setSchedule] = React.useState<WeeklySchedule>(
    INITIAL_WEEKLY_SCHEDULE
  );
  const [unavailableRanges, setUnavailableRanges] = React.useState<
    UnavailableRange[]
  >(INITIAL_UNAVAILABLE_RANGES);
  const [bookingRules, setBookingRules] = React.useState<BookingRules>(
    RECOMMENDED_BOOKING_RULES
  );
  const [timezone, setTimezone] = React.useState("Asia/Kolkata (IST)");

  // Dashboard calls state
  const [requests, setRequests] = React.useState<CallRequestItem[]>(
    INITIAL_CALL_REQUESTS
  );
  const [upcomingCalls, setUpcomingCalls] = React.useState<UpcomingCallItem[]>(
    INITIAL_UPCOMING_CALLS
  );
  const [callPhase, setCallPhase] = React.useState<LiveCallPhase>("join-window");

  // C32 Decline + Undo state
  const [lastDeclined, setLastDeclined] =
    React.useState<CallRequestItem | null>(null);
  const declineTimerRef = React.useRef<number | null>(null);

  // C49 Cancel All + Undo state
  const [previousUpcoming, setPreviousUpcoming] = React.useState<
    UpcomingCallItem[] | null
  >(null);
  const [cancelledAllToast, setCancelledAllToast] = React.useState(false);

  // C51 / C51b Global Any-Page Call Notification
  const [globalNotification, setGlobalNotification] =
    React.useState<GlobalCallNotificationType>(null);

  function handleAcceptRequest(id: string) {
    const req = requests.find((r) => r.id === id);
    if (!req) return;
    setRequests((prev) => prev.filter((r) => r.id !== id));
    setUpcomingCalls((prev) => [
      ...prev,
      {
        id: `accepted-${req.id}`,
        name: req.name,
        initial: req.initial,
        dayShort: req.dayShort,
        dayNum: req.dayNum,
        callType: req.callType,
        timeRange: req.timeRange,
        durationLabel: req.durationLabel,
        priceLabel: req.priceLabel,
      },
    ]);
  }

  function handleDeclineRequest(req: CallRequestItem) {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setLastDeclined(req);
    if (declineTimerRef.current) window.clearTimeout(declineTimerRef.current);
    declineTimerRef.current = window.setTimeout(() => {
      setLastDeclined(null);
    }, 6000);
  }

  function handleUndoDecline() {
    if (!lastDeclined) return;
    setRequests((prev) => [lastDeclined, ...prev]);
    setLastDeclined(null);
    if (declineTimerRef.current) window.clearTimeout(declineTimerRef.current);
  }

  function handleCancelAllUpcoming() {
    setPreviousUpcoming(upcomingCalls);
    setUpcomingCalls([]);
    setCancelledAllToast(true);
    window.setTimeout(() => {
      setCancelledAllToast(false);
    }, 6000);
  }

  function handleUndoCancelAll() {
    if (!previousUpcoming) return;
    setUpcomingCalls(previousUpcoming);
    setPreviousUpcoming(null);
    setCancelledAllToast(false);
  }

  function handleCycleCallPhase() {
    setCallPhase((prev) =>
      prev === "scheduled"
        ? "join-window"
        : prev === "join-window"
          ? "live"
          : "scheduled"
    );
  }

  function navigateToNav(nav: SidebarNavId) {
    if (nav === "home") {
      setSubView("home");
      if (upcomingCalls.length > 0) {
        setGlobalNotification(
          callPhase === "live" ? "live-now" : "upcoming-10m"
        );
      }
      return;
    }

    if (nav === "bookings") {
      setGlobalNotification(null);
      setSubView(hasCompletedSetup ? "dashboard" : "intro");
    }
  }

  function handleSelectNav(nav: SidebarNavId) {
    if (subView === "availability" && availabilityDirty) {
      setPendingNav(nav);
      return;
    }
    navigateToNav(nav);
  }

  const activeNav: SidebarNavId = subView === "home" ? "home" : "bookings";

  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-[#18181B] lg:flex-row">
      {/* Mobile / Tablet Top Header (< lg) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#EAEAEF] bg-[#FAFAFB] px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="size-5 rounded-[5px] bg-[#141416]" />
          <span className="text-[14px] font-semibold tracking-[-0.015em] text-[#18181B]">
            Creators.app
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[8px] border border-[#EAEAEF] bg-white text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
        >
          <Menu className="size-4" />
        </button>
      </header>

      {/* Desktop Sidebar (lg+) */}
      <CreatorSidebar
        activeNav={activeNav}
        username={username}
        userName={userName}
        userEmail={userEmail}
        onOpenWebsite={onOpenWebsite}
        onSelectNav={handleSelectNav}
        className="hidden lg:flex"
      />

      {/* Mobile / Tablet Slide-Over Sidebar Drawer (< lg) */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation backdrop"
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
          />
          <CreatorSidebar
            activeNav={activeNav}
            username={username}
            userName={userName}
            userEmail={userEmail}
            onOpenWebsite={onOpenWebsite}
            onSelectNav={handleSelectNav}
            onCloseMobile={() => setMobileMenuOpen(false)}
            className="relative z-10 h-full shadow-[0_20px_50px_rgba(0,0,0,0.18)]"
          />
        </div>
      )}

      <main className="min-w-0 flex-1 bg-white">
        {subView === "home" && (
          <HomePlaceholderView
            creatorFirstName={
              username === "aanya" ? "Aanya" : userName.split(" ")[0]
            }
          />
        )}

        {subView === "intro" && (
          <BookingsIntro onSetupBookings={() => setSubView("availability")} />
        )}

        {subView === "availability" && (
          <AvailabilityView
            schedule={schedule}
            unavailableRanges={unavailableRanges}
            bookingRules={bookingRules}
            timezone={timezone}
            bookingSlug={username === "aanya" ? "aisha" : username}
            onChangeSchedule={setSchedule}
            onChangeUnavailable={setUnavailableRanges}
            onChangeRules={setBookingRules}
            onChangeTimezone={setTimezone}
            onDirtyChange={setAvailabilityDirty}
            pendingExternalLeave={Boolean(pendingNav)}
            onClearExternalLeave={() => setPendingNav(null)}
            onConfirmExternalLeave={() => {
              const target = pendingNav;
              setPendingNav(null);
              if (target) navigateToNav(target);
            }}
            onBack={() => setSubView(hasCompletedSetup ? "dashboard" : "intro")}
            onSaved={() => setHasCompletedSetup(true)}
          />
        )}

        {subView === "dashboard" && (
          <BookingsDashboard
            requests={requests}
            upcomingCalls={upcomingCalls}
            callPhase={callPhase}
            onCycleCallPhase={handleCycleCallPhase}
            onAcceptRequest={handleAcceptRequest}
            onDeclineRequest={handleDeclineRequest}
            onUndoDecline={handleUndoDecline}
            lastDeclined={lastDeclined}
            onCancelAllUpcoming={handleCancelAllUpcoming}
            onUndoCancelAll={handleUndoCancelAll}
            cancelledAllToast={cancelledAllToast}
            onManageAvailability={() => setSubView("availability")}
          />
        )}
      </main>

      {/* C51 / C51b Global Any-Page Call Notification */}
      <CallNotificationToast
        type={globalNotification}
        callerName={upcomingCalls[0]?.name || "Kabir Singh"}
        callerInitial={upcomingCalls[0]?.initial || "K"}
        callSummary={`${upcomingCalls[0]?.name || "Kabir Singh"} · ${upcomingCalls[0]?.callType || "Video"} · ${upcomingCalls[0]?.durationLabel || "30 min"}`}
        onDismiss={() => setGlobalNotification(null)}
        onAction={() => {
          setGlobalNotification(null);
          setHasCompletedSetup(true);
          setSubView("dashboard");
        }}
      />
    </div>
  );
}
