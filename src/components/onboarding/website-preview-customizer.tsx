"use client";

import * as React from "react";
import {
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Image as ImageIcon,
  Link2,
  Pin,
  Send,
} from "lucide-react";
import { cn } from "cn";
import type { CreatorProfileData } from "@/components/auth/creator-auth-modal";

type ThemeColorId = "purple" | "charcoal" | "orange" | "red";
type ThemeFontId = "geist" | "figtree" | "dm-sans" | "urbanist";

interface ThemeColorOption {
  id: ThemeColorId;
  label: string;
  hex: string;
  hoverHex: string;
  gradientFrom: string;
  gradientTo: string;
}

const COLOR_OPTIONS: ThemeColorOption[] = [
  {
    id: "purple",
    label: "Purple",
    hex: "#5B2EFF",
    hoverHex: "#4B22E0",
    gradientFrom: "#5B2EFF",
    gradientTo: "#1E1645",
  },
  {
    id: "charcoal",
    label: "Charcoal",
    hex: "#09090B",
    hoverHex: "#27272A",
    gradientFrom: "#27272A",
    gradientTo: "#09090B",
  },
  {
    id: "orange",
    label: "Orange",
    hex: "#FF5500",
    hoverHex: "#E04A00",
    gradientFrom: "#FF5500",
    gradientTo: "#4A1805",
  },
  {
    id: "red",
    label: "Red",
    hex: "#E11D2E",
    hoverHex: "#C41625",
    gradientFrom: "#E11D2E",
    gradientTo: "#450A14",
  },
];

const FONT_OPTIONS: Array<{
  id: ThemeFontId;
  label: string;
  fontFamily: string;
}> = [
  {
    id: "geist",
    label: "Geist",
    fontFamily: "var(--font-geist-sans), sans-serif",
  },
  {
    id: "figtree",
    label: "Figtree",
    fontFamily: "var(--font-figtree), sans-serif",
  },
  {
    id: "dm-sans",
    label: "DM Sans",
    fontFamily: "var(--font-dm-sans), sans-serif",
  },
  {
    id: "urbanist",
    label: "Urbanist",
    fontFamily: "var(--font-urbanist), sans-serif",
  },
];

const HIGHLIGHTS = ["Yoga", "Recipes", "Studio", "Q&A", "Travel"];

interface WebsitePreviewCustomizerProps {
  profile: CreatorProfileData;
  onComplete: (config: { color: ThemeColorId; font: ThemeFontId }) => void;
  onSkip: () => void;
}

export function WebsitePreviewCustomizer({
  profile,
  onComplete,
  onSkip,
}: WebsitePreviewCustomizerProps) {
  const [selectedColorId, setSelectedColorId] =
    React.useState<ThemeColorId>("purple");
  const [selectedFontId, setSelectedFontId] =
    React.useState<ThemeFontId>("geist");

  const activeColor =
    COLOR_OPTIONS.find((c) => c.id === selectedColorId) ?? COLOR_OPTIONS[0];
  const activeFont =
    FONT_OPTIONS.find((f) => f.id === selectedFontId) ?? FONT_OPTIONS[0];

  const displayName =
    profile.firstName || profile.lastName
      ? `${profile.firstName} ${profile.lastName}`.trim()
      : "Maya Chen";
  const displayUsername = profile.username || "aanya";

  return (
    <div className="min-h-screen w-full bg-white text-[#18181B]">
      <div className="mx-auto max-w-[1160px] px-5 pt-10 pb-14 sm:px-8">
        {/* Page Header */}
        <header className="text-center">
          <h1 className="text-[26px] leading-[1.2] font-bold tracking-[-0.025em] text-[#18181B] sm:text-[28px]">
            Here&apos;s your website
          </h1>
          <p className="mt-1.5 text-[14px] text-[#71717A]">
            Preview and customize the look — you can always change this later.
          </p>
        </header>

        {/* Main 2-Column Workspace */}
        <div className="mt-9 grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_340px]">
          {/* Left Column: Browser Preview + Bottom Actions */}
          <div>
            {/* Browser Mockup Container */}
            <div
              className="overflow-hidden rounded-[16px] border border-[#E5E5E7] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
              style={{ fontFamily: activeFont.fontFamily }}
            >
              {/* Browser Top Bar */}
              <div className="flex h-11 items-center gap-3 border-b border-[#EAEAE6] bg-[#F4F3EF] px-4">
                <div className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full bg-[#D4D4D8]" />
                  <span className="size-2.5 rounded-full bg-[#D4D4D8]" />
                  <span className="size-2.5 rounded-full bg-[#D4D4D8]" />
                </div>
                <div className="rounded-full border border-[#E7E6E2] bg-white px-3.5 py-0.5 text-[11.5px] text-[#71717A]">
                  creators.app/{displayUsername}
                </div>
              </div>

              {/* Site Mini Header */}
              <div className="flex items-center justify-between border-b border-[#F2F2F2] px-5 py-2.5">
                <div className="flex items-center gap-4 text-[11px]">
                  <span className="border-b-[1.5px] border-[#18181B] pb-0.5 font-semibold text-[#18181B]">
                    Home
                  </span>
                  <span className="pb-0.5 text-[#71717A]">Exclusive</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-medium text-[#3F3F46]">
                    Log In
                  </span>
                  <span
                    className="rounded-[6px] px-3 py-1 text-[11px] font-medium text-white transition-colors"
                    style={{ backgroundColor: activeColor.hex }}
                  >
                    Join
                  </span>
                  <Send className="size-3 text-[#71717A]" />
                </div>
              </div>

              {/* Preview Body: 3-column mini layout */}
              <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-[180px_1fr_160px]">
                {/* Left Profile Sidebar */}
                <div>
                  <div className="overflow-hidden rounded-[12px] border border-[#EFEFEB] bg-[#F7F6F3]">
                    {/* Cover Photo Banner */}
                    <div className="relative h-[156px] w-full bg-gradient-to-b from-[#9CA3AF] via-[#C7B8A8] to-[#52525B]">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_25%,rgba(255,244,230,0.45),transparent_60%)]" />
                    </div>

                    {/* Overlapping Avatar */}
                    <div className="relative px-3 pt-7 pb-3 text-center">
                      <div className="absolute -top-6 left-1/2 size-12 -translate-x-1/2 overflow-hidden rounded-full border-2 border-white bg-[#D9D9DC] shadow-sm">
                        {profile.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={profile.avatarUrl}
                            alt={displayName}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center bg-gradient-to-br from-[#FDE68A] to-[#C084FC] text-[13px] font-semibold text-[#18181B]">
                            {displayName.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-center gap-1">
                        <span className="truncate text-[12px] font-semibold text-[#18181B]">
                          {displayName}
                        </span>
                        <CheckCircle2 className="size-3 shrink-0 text-[#71717A]" />
                      </div>

                      <p className="mt-1.5 text-[9.5px] leading-[1.45] text-[#71717A]">
                        Yoga teacher &amp; wellness coach · slow living
                        advocate. Sharing what&apos;s helping me build a life
                        that feels good, one mindful step at a time{" "}
                        <span
                          className="font-medium"
                          style={{ color: activeColor.hex }}
                        >
                          see more
                        </span>
                      </p>

                      <div className="mt-3 grid grid-cols-2 gap-1.5">
                        <span
                          className="flex h-6 items-center justify-center rounded-[5px] text-[9.5px] font-medium text-white transition-colors"
                          style={{ backgroundColor: activeColor.hex }}
                        >
                          Send Enquiry
                        </span>
                        <span className="flex h-6 items-center justify-center gap-0.5 rounded-[5px] border border-[#E4E4E7] bg-white text-[9.5px] font-medium text-[#3F3F46]">
                          Connect
                          <ChevronDown className="size-2.5" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Highlights Box */}
                  <div className="mt-3 rounded-[12px] border border-[#EFEFEB] bg-[#F7F6F3] p-2.5">
                    <p className="text-[10px] font-semibold text-[#18181B]">
                      Highlights
                    </p>
                    <div className="mt-2 grid grid-cols-5 gap-1">
                      {HIGHLIGHTS.map((item) => (
                        <div key={item} className="text-center">
                          <div className="aspect-square w-full rounded-[6px] bg-[#EAE9E4]" />
                          <span className="mt-0.5 block truncate text-[7.5px] text-[#71717A]">
                            {item}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Middle Feed Column */}
                <div>
                  {/* Filter Pills */}
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[#18181B] px-2.5 py-0.5 text-[9.5px] font-medium text-white">
                      All
                    </span>
                    <span className="rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 text-[9.5px] text-[#52525B]">
                      Members Only
                    </span>
                    <span className="rounded-full border border-[#E4E4E7] bg-white px-2.5 py-0.5 text-[9.5px] text-[#52525B]">
                      Public
                    </span>
                  </div>

                  <p className="mt-2.5 text-[10px] font-semibold text-[#18181B]">
                    Recent
                  </p>
                  <div className="mt-1 flex items-center gap-1 text-[8.5px] text-[#71717A]">
                    <Pin className="size-2.5" />
                    <span>Pinned · 1h ago</span>
                  </div>

                  {/* Post 1: Collage Grid */}
                  <div className="mt-1.5 grid h-[132px] grid-cols-[1.35fr_1fr] gap-1 overflow-hidden rounded-[6px]">
                    <div className="flex items-center justify-center bg-[#CCCCCC]">
                      <ImageIcon className="size-3.5 text-[#71717A]" />
                    </div>
                    <div className="grid grid-cols-2 grid-rows-2 gap-1">
                      <div className="flex items-center justify-center bg-[#D6D6D6]">
                        <ImageIcon className="size-2.5 text-[#71717A]" />
                      </div>
                      <div className="flex items-center justify-center bg-[#D6D6D6]">
                        <ImageIcon className="size-2.5 text-[#71717A]" />
                      </div>
                      <div className="flex items-center justify-center bg-[#D6D6D6]">
                        <ImageIcon className="size-2.5 text-[#71717A]" />
                      </div>
                      <div className="flex items-center justify-center bg-[#3F3F46] text-[10px] font-semibold text-white">
                        +3
                      </div>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[9.5px] font-medium text-[#18181B]">
                    Sunday market haul + what&apos;s in my studio bag this week
                  </p>

                  {/* Post 2: Text Post */}
                  <div className="mt-3 border-t border-[#F4F4F5] pt-2.5">
                    <p className="text-[8px] text-[#A1A1AA]">2h ago</p>
                    <p className="mt-0.5 text-[9.5px] leading-[1.4] text-[#3F3F46]">
                      Three things I wish someone told me before my first year
                      of teaching yoga: your body will not look like your
                      students&apos; bodies, rest is a practice not a reward,
                      and the...
                    </p>
                    <p className="mt-0.5 text-[8.5px] font-semibold text-[#18181B]">
                      see more
                    </p>
                  </div>

                  {/* Post 3: Photo Pair */}
                  <div className="mt-3 border-t border-[#F4F4F5] pt-2.5">
                    <p className="text-[8px] text-[#A1A1AA]">5h ago</p>
                    <div className="mt-1.5 grid h-[112px] grid-cols-[1.35fr_1fr] gap-1 overflow-hidden rounded-[6px]">
                      <div className="flex items-center justify-center bg-[#CCCCCC]">
                        <ImageIcon className="size-3.5 text-[#71717A]" />
                      </div>
                      <div className="grid grid-rows-2 gap-1">
                        <div className="flex items-center justify-center bg-[#D6D6D6]">
                          <ImageIcon className="size-2.5 text-[#71717A]" />
                        </div>
                        <div className="flex items-center justify-center bg-[#D6D6D6]">
                          <ImageIcon className="size-2.5 text-[#71717A]" />
                        </div>
                      </div>
                    </div>
                    <p className="mt-1.5 text-[9.5px] font-medium text-[#18181B]">
                      Studio shoot
                    </p>
                  </div>
                </div>

                {/* Right Events & Subscriptions Column */}
                <div>
                  {/* Upcoming Event Card */}
                  <div
                    className="rounded-[12px] p-3 text-white transition-colors"
                    style={{
                      background: `linear-gradient(135deg, ${activeColor.gradientFrom} 0%, ${activeColor.gradientTo} 100%)`,
                    }}
                  >
                    <span className="inline-block rounded-full bg-white/15 px-2 py-0.5 text-[7.5px] font-semibold tracking-wider uppercase">
                      • UPCOMING EVENT
                    </span>
                    <p className="mt-4 text-[11px] leading-[1.3] font-semibold">
                      Live Q&amp;A: Building a Slow Morning Routine
                    </p>
                    <p className="mt-1 text-[8px] text-white/75">
                      Saturday · 9:00 AM
                    </p>
                    <span className="mt-2.5 inline-block rounded-full bg-white px-2.5 py-0.5 text-[8.5px] font-semibold text-[#18181B]">
                      Set Reminder
                    </span>
                  </div>

                  {/* Carousel Dots */}
                  <div className="mt-2 flex items-center justify-center gap-1">
                    <span className="size-1 rounded-full bg-[#18181B]" />
                    <span className="size-1 rounded-full bg-[#D4D4D8]" />
                    <span className="size-1 rounded-full bg-[#D4D4D8]" />
                  </div>

                  {/* Subscriptions */}
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-[#18181B]">
                      Subscriptions
                    </span>
                    <span className="text-[8.5px] text-[#71717A]">
                      View all &gt;
                    </span>
                  </div>

                  <div className="mt-2 flex flex-col gap-2">
                    <div className="rounded-[10px] border border-[#EFEFEB] bg-[#F7F6F3] p-2.5">
                      <p className="text-[9.5px] font-semibold text-[#18181B]">
                        Community
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold text-[#18181B]">
                        ₹199{" "}
                        <span className="text-[8px] font-normal text-[#71717A]">
                          /mo
                        </span>
                      </p>
                      <p className="mt-0.5 text-[8px] text-[#71717A]">
                        Community posts &amp; Lives
                      </p>
                      <span
                        className="mt-2 flex h-6 w-full items-center justify-center rounded-[5px] text-[9px] font-medium text-white transition-colors"
                        style={{ backgroundColor: activeColor.hex }}
                      >
                        Subscribe
                      </span>
                    </div>

                    <div className="rounded-[10px] border border-[#EFEFEB] bg-[#F7F6F3] p-2.5">
                      <p className="text-[9.5px] font-semibold text-[#18181B]">
                        Inner Circle
                      </p>
                      <p className="mt-0.5 text-[11px] font-bold text-[#18181B]">
                        ₹599{" "}
                        <span className="text-[8px] font-normal text-[#71717A]">
                          /mo
                        </span>
                      </p>
                      <p className="mt-0.5 text-[8px] text-[#71717A]">
                        Everything + 1:1 access
                      </p>
                      <span
                        className="mt-2 flex h-6 w-full items-center justify-center rounded-[5px] text-[9px] font-medium text-white transition-colors"
                        style={{ backgroundColor: activeColor.hex }}
                      >
                        Subscribe
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom CTA Buttons */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  onComplete({
                    color: selectedColorId,
                    font: selectedFontId,
                  })
                }
                className="h-11 cursor-pointer rounded-[10px] px-6 text-[13.5px] font-medium text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: activeColor.hex }}
              >
                Complete Building the Website
              </button>
              <button
                type="button"
                onClick={onSkip}
                className="h-11 cursor-pointer rounded-[10px] border border-[#E4E4E7] bg-[#F9F9FA] px-6 text-[13.5px] font-medium text-[#18181B] transition-colors hover:bg-[#F2F2F4]"
              >
                Skip to Dashboard
              </button>
            </div>
          </div>

          {/* Right Column: Make it yours + Highlights */}
          <aside className="flex flex-col gap-4">
            <div className="rounded-[16px] border border-[#E5E5E7] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-[#18181B]">
                Make it yours
              </h2>
              <p className="mt-1.5 text-[13px] leading-[1.45] text-[#71717A]">
                Pick a look for your site. You can change this anytime.
              </p>

              {/* Color Swatches */}
              <div className="mt-5">
                <p className="text-[12.5px] font-medium text-[#52525B]">
                  Color
                </p>
                <div className="mt-3 flex items-start gap-4">
                  {COLOR_OPTIONS.map((option) => {
                    const isSelected = option.id === selectedColorId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setSelectedColorId(option.id)}
                        className="flex cursor-pointer flex-col items-center gap-1.5"
                      >
                        <span
                          className={cn(
                            "size-8 rounded-full transition-shadow",
                            isSelected &&
                              "ring-2 ring-[#18181B] ring-offset-2 ring-offset-white"
                          )}
                          style={{ backgroundColor: option.hex }}
                        />
                        <span className="text-[11px] text-[#71717A]">
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Picker */}
              <div className="mt-6">
                <p className="text-[12.5px] font-medium text-[#52525B]">Font</p>
                <div className="mt-2.5 flex flex-col gap-2.5">
                  {FONT_OPTIONS.map((font) => {
                    const isSelected = font.id === selectedFontId;
                    return (
                      <button
                        key={font.id}
                        type="button"
                        onClick={() => setSelectedFontId(font.id)}
                        style={{ fontFamily: font.fontFamily }}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] bg-[#F1F0EC] px-4 py-3 text-left text-[13.5px] text-[#18181B] transition-colors",
                          isSelected
                            ? "border-[1.5px] border-[#18181B] font-medium"
                            : "border-[1.5px] border-transparent hover:bg-[#EAE8E2]"
                        )}
                      >
                        <span className="text-[13px] text-[#52525B]">Aa</span>
                        <span>{font.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Feature Checklist Card */}
            <div className="flex flex-col gap-3.5 rounded-[16px] border border-[#E5E5E7] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
              <div className="flex items-center gap-3 text-[13px] text-[#52525B]">
                <ImageIcon className="size-4 shrink-0 text-[#71717A]" />
                <span>Post exclusive content for your subscribers</span>
              </div>
              <div className="flex items-center gap-3 text-[13px] text-[#52525B]">
                <CreditCard className="size-4 shrink-0 text-[#71717A]" />
                <span>Sell memberships &amp; one-off unlocks</span>
              </div>
              <div className="flex items-center gap-3 text-[13px] text-[#52525B]">
                <Link2 className="size-4 shrink-0 text-[#71717A]" />
                <span>Replace every other bio link with this one</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
