"use client";

import * as React from "react";
import {
  BarChart2,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronRight,
  ChevronsUpDown,
  Handshake,
  Home,
  MessageCircle,
  Wallet,
  X,
  Zap,
} from "lucide-react";
import { cn } from "cn";

export type SidebarNavId =
  | "home"
  | "bookings"
  | "messages"
  | "analytics"
  | "brands"
  | "dm-automation"
  | "scheduling"
  | "wallet"
  | "learn";

interface CreatorSidebarProps {
  activeNav?: SidebarNavId;
  onSelectNav?: (id: SidebarNavId) => void;
  username?: string;
  userName?: string;
  userEmail?: string;
  onOpenWebsite?: () => void;
  className?: string;
  onCloseMobile?: () => void;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AK";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function CreatorSidebar({
  activeNav = "bookings",
  onSelectNav,
  username = "aanya",
  userName = "Karina Dang",
  userEmail = "karinadang.design@gmail.com",
  onOpenWebsite,
  className,
  onCloseMobile,
}: CreatorSidebarProps) {
  const overviewItems: Array<{
    id: SidebarNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "home", label: "Home", icon: Home },
    { id: "bookings", label: "Bookings", icon: Calendar },
    { id: "messages", label: "Messages", icon: MessageCircle },
    { id: "analytics", label: "Analytics", icon: BarChart2 },
  ];

  const mainItems: Array<{
    id: SidebarNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "brands", label: "Brands & Work", icon: Handshake, badge: 3 },
    { id: "dm-automation", label: "DM Automation", icon: Zap },
    { id: "scheduling", label: "Scheduling Posts", icon: CalendarClock },
  ];

  const moreItems: Array<{
    id: SidebarNavId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "wallet", label: "Wallet & Earnings", icon: Wallet },
    { id: "learn", label: "Learn & Earn", icon: BookOpen },
  ];

  function handleNavClick(id: SidebarNavId) {
    onSelectNav?.(id);
    onCloseMobile?.();
  }

  return (
    <aside
      className={cn(
        "sticky top-0 flex h-screen w-[232px] shrink-0 flex-col justify-between border-r border-[#EAEAEF] bg-[#FAFAFB] px-3.5 py-4",
        className
      )}
    >
      <div className="overflow-y-auto">
        {/* Brand */}
        <div className="flex items-center justify-between px-1.5 py-1">
          <div className="flex items-center gap-2.5">
            <span className="size-5 rounded-[5px] bg-[#141416]" />
            <span className="text-[14px] font-semibold tracking-[-0.015em] text-[#18181B]">
              Creators.app
            </span>
          </div>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-[#71717A] transition-colors hover:bg-[#EAEAEF] hover:text-[#18181B] lg:hidden"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        {/* YOUR WEBSITE */}
        <div className="mt-5">
          <p className="px-1.5 text-[10px] font-medium tracking-[0.08em] text-[#9CA3AF] uppercase">
            YOUR WEBSITE
          </p>
          <button
            type="button"
            onClick={() => {
              onOpenWebsite?.();
              onCloseMobile?.();
            }}
            className="mt-2 flex w-full cursor-pointer items-center justify-between rounded-[10px] border border-[#EAEAEF] bg-white px-2.5 py-2 text-left transition-colors hover:border-[#D4D4D8]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[10.5px] font-semibold text-white">
                AK
              </span>
              <span className="truncate text-[12.5px] font-medium text-[#27272A]">
                creators.app/{username}
              </span>
            </div>
            <ChevronRight className="size-3.5 shrink-0 text-[#A1A1AA]" />
          </button>
        </div>

        {/* OVERVIEW */}
        <div className="mt-6">
          <p className="px-1.5 text-[10px] font-medium tracking-[0.08em] text-[#9CA3AF] uppercase">
            OVERVIEW
          </p>
          <nav className="mt-1.5 flex flex-col gap-0.5" aria-label="Overview">
            {overviewItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] transition-colors",
                    isActive
                      ? "border border-[#EAEAEF] bg-white font-medium text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      : "border border-transparent font-normal text-[#52525B] hover:bg-[#F2F2F5] hover:text-[#18181B]"
                  )}
                >
                  <Icon
                    className={cn(
                      "size-4 stroke-[1.7]",
                      isActive ? "text-[#18181B]" : "text-[#71717A]"
                    )}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* MAIN */}
        <div className="mt-6">
          <p className="px-1.5 text-[10px] font-medium tracking-[0.08em] text-[#9CA3AF] uppercase">
            MAIN
          </p>
          <nav className="mt-1.5 flex flex-col gap-0.5" aria-label="Main">
            {mainItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[8px] px-2.5 py-2 text-[13px] transition-colors",
                    isActive
                      ? "border border-[#EAEAEF] bg-white font-medium text-[#18181B] shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      : "border border-transparent font-normal text-[#52525B] hover:bg-[#F2F2F5] hover:text-[#18181B]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="size-4 stroke-[1.7] text-[#71717A]" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span className="flex size-[18px] items-center justify-center rounded-full bg-[#E11D48] text-[10px] font-semibold text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* MORE */}
        <div className="mt-6">
          <p className="px-1.5 text-[10px] font-medium tracking-[0.08em] text-[#9CA3AF] uppercase">
            MORE
          </p>
          <nav className="mt-1.5 flex flex-col gap-0.5" aria-label="More">
            {moreItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] border border-transparent px-2.5 py-2 text-[13px] font-normal text-[#52525B] transition-colors hover:bg-[#F2F2F5] hover:text-[#18181B]"
                >
                  <Icon className="size-4 stroke-[1.7] text-[#71717A]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Profile Card */}
      <div className="pt-4">
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between rounded-[10px] border border-[#EAEAEF] bg-white px-2.5 py-2 text-left transition-colors hover:border-[#D4D4D8]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#18181B] text-[10.5px] font-semibold text-white">
              {getInitials(userName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-medium text-[#18181B]">
                {userName}
              </p>
              <p className="truncate text-[11px] text-[#71717A]">{userEmail}</p>
            </div>
          </div>
          <ChevronsUpDown className="size-3.5 shrink-0 text-[#A1A1AA]" />
        </button>
      </div>
    </aside>
  );
}
