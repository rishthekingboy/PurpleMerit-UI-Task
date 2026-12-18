"use client";

import * as React from "react";
import { ArrowUpRight, Calendar, Handshake } from "lucide-react";

interface BookingsIntroProps {
  onSetupBookings: () => void;
}

export function BookingsIntro({ onSetupBookings }: BookingsIntroProps) {
  return (
    <div className="mx-auto max-w-[980px] px-4 py-6 sm:px-6 md:px-10 md:py-8">
      {/* Page Header */}
      <div>
        <h1 className="text-[24px] leading-[1.2] font-bold tracking-[-0.02em] text-[#18181B]">
          Bookings
        </h1>
        <p className="mt-1 text-[13.5px] text-[#71717A]">
          Get booked for 1:1 calls by fans and brands.
        </p>
      </div>

      {/* Dark Hero Card */}
      <section className="relative mt-6 overflow-hidden rounded-[20px] bg-[#141417] px-5 py-8 text-white sm:px-10 sm:py-11">
        {/* Subtle concentric rings on right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-12 hidden -translate-y-1/2 lg:block"
        >
          <div className="flex size-[440px] items-center justify-center rounded-full border border-white/[0.06]">
            <div className="flex size-[330px] items-center justify-center rounded-full border border-white/[0.07]">
              <div className="size-[220px] rounded-full border border-white/[0.08]" />
            </div>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_300px]">
          {/* Left Copy */}
          <div className="max-w-[460px]">
            <p className="text-[10.5px] font-medium tracking-[0.12em] text-[#A1A1AA] uppercase">
              BOOKINGS · 1:1 CALLS
            </p>
            <h2 className="mt-3 text-[30px] leading-[1.15] font-bold tracking-[-0.025em] text-white sm:text-[34px]">
              Get paid for your time,
              <br />
              and let brands come to you
            </h2>
            <p className="mt-3.5 text-[13.5px] leading-[1.55] text-[#A1A1AA]">
              Fans book paid video or voice calls with you. Brands book calls to
              talk collabs. You set the hours and prices — and approve every
              request.
            </p>

            <button
              type="button"
              onClick={onSetupBookings}
              className="mt-6 inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] bg-white px-5 text-[13.5px] font-semibold text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
            >
              <span>Set up bookings</span>
              <ArrowUpRight className="size-4 stroke-[2]" />
            </button>

            <p className="mt-4 text-[11.5px] text-[#71717A]">
              Takes about 3 minutes. Nothing goes live until you share your
              link.
            </p>
          </div>

          {/* Right Preview Floating Card */}
          <div className="relative hidden flex-col items-end lg:flex">
            <div className="w-[268px] rotate-[2.5deg] rounded-[14px] bg-white p-4 text-[#18181B] shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#F4F4F5] text-[11px] font-semibold text-[#52525B]">
                    P
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-[#18181B]">
                      Priya Sharma
                    </p>
                    <p className="text-[10.5px] text-[#71717A]">
                      Video · 30 min · Thu 4:00 PM
                    </p>
                  </div>
                </div>
                <span className="text-[12.5px] font-bold text-[#18181B]">
                  ₹1,500
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <span className="flex h-8 items-center justify-center rounded-[7px] border border-[#E4E4E7] bg-white text-[12px] font-medium text-[#3F3F46]">
                  Decline
                </span>
                <span className="flex h-8 items-center justify-center rounded-[7px] bg-[#141416] text-[12px] font-medium text-white">
                  Accept
                </span>
              </div>
            </div>

            <div className="mt-5 mr-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-medium text-[#18181B] shadow-[0_10px_25px_rgba(0,0,0,0.35)]">
              <Handshake className="size-3.5 text-[#52525B]" />
              <span>Nike wants a collab call</span>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started Checklist Card */}
      <section className="mt-5 overflow-hidden rounded-[16px] border border-[#E5E5E7] bg-white">
        <div className="flex items-center justify-between border-b border-[#EFEFF1] px-6 py-3.5">
          <p className="text-[10.5px] font-medium tracking-[0.08em] text-[#71717A] uppercase">
            GET STARTED · 2 STEPS · 2 IS OPTIONAL
          </p>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <span className="h-1 w-5 rounded-full bg-[#E4E4E7]" />
              <span className="h-1 w-5 rounded-full bg-[#E4E4E7]" />
            </div>
            <span className="text-[11.5px] text-[#71717A]">0 of 2 done</span>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[#EFEFF1] md:grid-cols-2 md:divide-x md:divide-y-0">
          {/* Step 1 */}
          <div className="p-6">
            <span className="flex size-6 items-center justify-center rounded-[6px] bg-[#F4F4F5] text-[11.5px] font-semibold text-[#52525B]">
              1
            </span>
            <h3 className="mt-3 text-[15px] font-semibold text-[#18181B]">
              Set your hours &amp; prices
            </h3>
            <p className="mt-1.5 text-[13px] leading-[1.5] text-[#71717A]">
              Pick when people can book you and what each call costs — all on
              one page.
            </p>
            <button
              type="button"
              onClick={onSetupBookings}
              className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-[8px] bg-[#141416] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#262629]"
            >
              <Calendar className="size-3.5" />
              <span>Set hours &amp; prices</span>
            </button>
          </div>

          {/* Step 2 */}
          <div className="p-6">
            <span className="flex size-6 items-center justify-center rounded-[6px] bg-[#F4F4F5] text-[11.5px] font-semibold text-[#52525B]">
              2
            </span>
            <div className="mt-3 flex items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#18181B]">
                Let AI take brand calls
              </h3>
              <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-[10.5px] font-medium text-[#71717A]">
                Optional
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-[1.5] text-[#71717A]">
              Your AI agent talks in your voice, finds out budget and timeline,
              and sends you a summary.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
