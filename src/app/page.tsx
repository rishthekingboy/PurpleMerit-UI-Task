"use client";

import * as React from "react";
import { DummyLandingPage } from "@/components/landing/dummy-landing-page";
import {
  CreatorAuthModal,
  type CreatorProfileData,
} from "@/components/auth/creator-auth-modal";
import { WebsitePreviewCustomizer } from "@/components/onboarding/website-preview-customizer";
import { BookingsShell } from "@/components/bookings/bookings-shell";

type AppView = "landing" | "website-customizer" | "bookings";

export default function HomePage() {
  const [view, setView] = React.useState<AppView>("landing");
  const [authOpen, setAuthOpen] = React.useState(false);
  const [creatorProfile, setCreatorProfile] =
    React.useState<CreatorProfileData>({
      firstName: "",
      lastName: "",
      username: "",
      avatarUrl: null,
    });

  if (view === "bookings") {
    const fullName =
      `${creatorProfile.firstName} ${creatorProfile.lastName}`.trim() ||
      "Karina Dang";
    return (
      <BookingsShell
        initialView="intro"
        username={creatorProfile.username || "aanya"}
        userName={fullName}
        userEmail={creatorProfile.email || "karinadang.design@gmail.com"}
        onOpenWebsite={() => setView("website-customizer")}
      />
    );
  }

  if (view === "website-customizer") {
    return (
      <WebsitePreviewCustomizer
        profile={creatorProfile}
        onComplete={() => setView("bookings")}
        onSkip={() => setView("bookings")}
      />
    );
  }

  return (
    <>
      <DummyLandingPage
        onOpenAuth={() => setAuthOpen(true)}
        isBlurred={authOpen}
      />

      <CreatorAuthModal
        open={authOpen}
        onOpenChange={setAuthOpen}
        onCompleteProfile={(profile) => {
          setCreatorProfile(profile);
          setAuthOpen(false);
          setView("website-customizer");
        }}
        onLoginSuccess={({ email }) => {
          setCreatorProfile((prev) => ({ ...prev, email }));
        }}
      />
    </>
  );
}
