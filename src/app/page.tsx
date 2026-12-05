"use client";

import React, { useState } from "react";
import { CommandCentre } from "@/components/CommandCentre";
import { AppView, LandingPage } from "@/components/LandingPage";

export default function HomePage() {
  const [view, setView] = useState<AppView>("landing");

  if (view === "landing") {
    return <LandingPage onNavigate={setView} />;
  }

  return <CommandCentre activeView={view} onNavigate={setView} />;
}
