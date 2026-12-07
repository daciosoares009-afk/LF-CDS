"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const SESSION_KEY = "lf-cds:brand-intro:shown";
const FULL_MOTION_DURATION = 1200;
const REDUCED_MOTION_DURATION = 350;

export function BrandIntro() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, "true");
    } catch {
      // Storage can be unavailable in restricted browser contexts.
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const frame = window.requestAnimationFrame(() => setIsVisible(true));
    const timeout = window.setTimeout(
      () => setIsVisible(false),
      reducedMotion ? REDUCED_MOTION_DURATION : FULL_MOTION_DURATION,
    );

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="brand-intro" aria-hidden="true">
      <div className="brand-intro-content">
        <div className="brand-intro-mark">
          <Image
            src="/logo-lf.jpeg"
            alt=""
            width={1254}
            height={1254}
            priority
            unoptimized
            className="brand-intro-logo"
          />
        </div>
        <p className="brand-intro-slogan">POTÊNCIA &amp; QUALIDADE</p>
      </div>
    </div>
  );
}
