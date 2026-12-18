"use client";

import * as React from "react";
import { cn } from "cn";

interface DummyLandingPageProps {
  onOpenAuth: () => void;
  isBlurred?: boolean;
}

const NAV_ITEMS = ["Nav 1", "Nav 2", "Nav 3", "Nav 4"];

export function DummyLandingPage({
  onOpenAuth,
  isBlurred = false,
}: DummyLandingPageProps) {
  return (
    <div
      className={cn(
        "min-h-screen w-full bg-white text-[#18181B] transition-[filter] duration-200",
        isBlurred && "blur-[5px] select-none pointer-events-none"
      )}
      aria-hidden={isBlurred}
    >
      {/* Top Navbar */}
      <header className="w-full border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-10">
          {/* Left: Logo Placeholder + Nav Links */}
          <div className="flex items-center gap-10 md:gap-16">
            <div
              className="h-5 w-24 rounded-[2px] bg-[#CCCCCC]"
              aria-label="Logo placeholder"
            />
            <nav className="hidden items-center gap-7 sm:flex" aria-label="Primary">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase().replace(/\s+/g, "-")}`}
                  onClick={(e) => e.preventDefault()}
                  className="text-[13px] font-normal text-[#52525B] transition-colors hover:text-[#18181B]"
                >
                  {item}
                </a>
              ))}
            </nav>
          </div>

          {/* Right: Auth Actions */}
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenAuth}
              className="cursor-pointer text-[13px] font-medium text-[#18181B] transition-opacity hover:opacity-75"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onOpenAuth}
              className="cursor-pointer rounded-[6px] bg-[#141416] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#27272A]"
            >
              Join as a Creator
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto flex max-w-[1040px] flex-col items-center px-6 pt-16 pb-20 text-center sm:pt-20">
        <p className="text-[11px] font-medium tracking-[0.12em] text-[#9CA3AF] uppercase">
          PLACEHOLDER EYEBROW TEXT
        </p>

        <h1 className="mt-4 max-w-[600px] text-[36px] leading-[1.15] font-bold tracking-[-0.025em] text-[#222222] sm:text-[46px]">
          Lo-Fi Dummy Headline Goes
          <br />
          Here
        </h1>

        <p className="mt-4 max-w-[440px] text-[15px] leading-[1.55] text-[#6B7280]">
          Placeholder supporting copy for the dummy landing page. This text
          stands in for real messaging until content is finalized.
        </p>

        {/* Hero CTA Buttons */}
        <div className="mt-7 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onOpenAuth}
            className="h-10 cursor-pointer rounded-[6px] bg-[#4A4A4A] px-5 text-[13px] font-medium text-white transition-colors hover:bg-[#333333]"
          >
            Get Started
          </button>
          <button
            type="button"
            className="h-10 cursor-pointer rounded-[6px] border border-[#D4D4D8] bg-white px-5 text-[13px] font-medium text-[#3F3F46] transition-colors hover:bg-[#F9FAFB]"
          >
            Learn More
          </button>
        </div>

        {/* Hero Image Placeholder */}
        <div className="mt-10 flex h-[340px] w-full max-w-[820px] items-center justify-center bg-[#D6D6D6] sm:h-[420px]">
          <span className="text-[12px] font-medium tracking-[0.06em] text-[#8A8A8A] uppercase">
            IMAGE PLACEHOLDER
          </span>
        </div>
      </main>
    </div>
  );
}
