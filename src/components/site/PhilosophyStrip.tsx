"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { StudioStandard } from "@/types/cms";

interface PhilosophyStripProps {
  standards: StudioStandard[];
}

export function PhilosophyStrip({ standards }: PhilosophyStripProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const razorLineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const lineEl = razorLineRef.current;
    if (!sectionEl || !lineEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.fromTo(
        lineEl,
        { scaleX: 0.22 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top 85%",
            end: "bottom 35%",
            scrub: 0.4,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-y border-white/10 bg-[#070d18] text-[#f1f5f9]"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-xl font-medium tracking-tight sm:text-2xl">
            Стандарты работы студии
          </h2>
          <p className="text-sm text-[#9aa8c2]">
            Три правила каждого визита без компромиссов
          </p>
        </div>

        <div className="relative mb-10 h-px w-full bg-white/15">
          <div
            ref={razorLineRef}
            className="h-px w-full origin-left bg-[var(--accent)]"
          />
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          {standards.map((item) => (
            <div key={item.title} className="space-y-2.5">
              <h3 className="text-base font-semibold text-[#f1f5f9]">
                {item.title}
              </h3>
              <p className="max-w-sm text-sm leading-relaxed text-[#9aa8c2]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
