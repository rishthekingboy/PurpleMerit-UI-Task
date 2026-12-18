"use client";

import * as React from "react";

interface HomePlaceholderViewProps {
  creatorFirstName?: string;
}

export function HomePlaceholderView({
  creatorFirstName = "Aanya",
}: HomePlaceholderViewProps) {
  return (
    <div className="mx-auto max-w-[1040px] px-6 py-8 sm:px-10">
      <div>
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#18181B]">
          Good afternoon, {creatorFirstName}
        </h1>
        <p className="mt-1 text-[13px] text-[#71717A]">
          Here&apos;s what&apos;s happening with your page today.
        </p>
      </div>

      {/* 4 Skeleton KPI Cards matching Figma C51 / C51b */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-[92px] rounded-[14px] border border-[#EAEAEF] bg-white p-4"
          >
            <div className="h-2.5 w-24 rounded-full bg-[#DFDDD7]" />
            <div className="mt-3.5 h-5 w-14 rounded-md bg-[#EAEAEF]" />
          </div>
        ))}
      </div>

      {/* 2 Large Skeleton Panels matching Figma C51 / C51b */}
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="h-[340px] rounded-[16px] border border-[#EAEAEF] bg-white p-5"
          >
            <div className="h-2.5 w-56 rounded-full bg-[#DFDDD7]" />
            <div className="mt-4 h-2.5 w-40 rounded-full bg-[#EAEAEF]" />
            <div className="mt-3 h-2.5 w-full rounded-full bg-[#EAEAEF]" />
            <div className="mt-3 h-2.5 w-5/6 rounded-full bg-[#EAEAEF]" />
            <div className="mt-3 h-2.5 w-2/3 rounded-full bg-[#EAEAEF]" />
          </div>
        ))}
      </div>
    </div>
  );
}
