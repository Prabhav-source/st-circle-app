"use client";

import { useCallback, useState } from "react";
import { Shell } from "@/components/layout/shell";
import { Hero } from "@/components/sections/hero";
import { FeatureGrid } from "@/components/sections/feature-grid";
import { SoloModeEntry } from "@/components/sections/solo-mode";
import { OpeningAnimation } from "@/components/sections/opening-animation";

export function HomeClient() {
  const [introFinished, setIntroFinished] = useState(false);
  const handleIntroFinish = useCallback(() => setIntroFinished(true), []);

  return (
    <Shell>
      <Hero />
      <FeatureGrid />
      <SoloModeEntry />
      {!introFinished && <OpeningAnimation onFinish={handleIntroFinish} />}
    </Shell>
  );
}