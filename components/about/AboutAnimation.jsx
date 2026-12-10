"use client";

import Lottie from "lottie-react";
import aboutLottie from "@/animations/about.json";

export default function AboutAnimation() {
  return (
    <div aria-hidden="true">
      <Lottie animationData={aboutLottie} loop />
    </div>
  );
}
